import type { Query } from "./query";
import { QueryLanguage } from "../../common/query-language";

export const fetchExternalApiQueries: Partial<Record<QueryLanguage, Query>> = {
  // Right now, there are no bundled queries. However, if we're adding a new
  // language for the model editor, we can add the query here.
  [QueryLanguage.Go]: {
    applicationModeQuery: `
/**
 * @name External API Usage (Application Mode)
 * @description Finds all usages of external APIs in Go code
 * @kind table
 * @id go/model-editor/external-api-usage-application
 * @tags modeleditor endpoints application-mode
 */

import go
import semmle.go.dataflow.ExternalFlow

/**
 * Gets the package name for a callable, handling both methods and functions.
 */
string getPackageName(Function callable) {
  result = callable.getPackage().getPath()
}

/**
 * Gets the type name for a method's receiver, or empty string for functions.
 */
string getTypeName(Function callable) {
  if callable instanceof Method
  then result = callable.(Method).getReceiverBaseType().getName()
  else result = ""
}

/**
 * Gets the modeled method type if it's already modeled, or "none" otherwise.
 */
string getModeledMethodType(Function callable) {
  exists(string package, string type, string name |
    package = getPackageName(callable) and
    type = getTypeName(callable) and
    name = callable.getName()
  |
    sourceModel(package, type, _, name, _, _, _, _, _, _) and result = "source"
    or
    sinkModel(package, type, _, name, _, _, _, _, _, _) and result = "sink"
    or
    summaryModel(package, type, _, name, _, _, _, _, _, _, _) and result = "summary"
    or
    neutralModel(package, type, name, _, _, _) and result = "neutral"
  )
  or
  not exists(string package, string type, string name |
    package = getPackageName(callable) and
    type = getTypeName(callable) and
    name = callable.getName()
  |
    sourceModel(package, type, _, name, _, _, _, _, _, _) or
    sinkModel(package, type, _, name, _, _, _, _, _, _) or
    summaryModel(package, type, _, name, _, _, _, _, _, _) or
    neutralModel(package, type, name, _, _, _)
  ) and
  result = "none"
}

/**
 * Gets whether a callable is already modeled.
 */
boolean isSupported(Function callable) {
  if getModeledMethodType(callable) != "none" then result = true else result = false
}

/**
 * Gets the classification of the call location.
 */
string getClassification(DataFlow::CallNode call) {
  if call.getFile() instanceof TestFile
  then result = "test"
  else
    if call.getFile().getAbsolutePath().matches("%/generated/%")
    then result = "generated"
    else result = "unknown"
}

/**
 * Gets the kind of callable - "method" or "function".
 */
string getKind(Function callable) {
  if callable instanceof Method then result = "method" else result = "function"
}

from DataFlow::CallNode call, Function callable
where
  // The call targets this callable
  callable = call.getACallee() and
  // The callable is defined outside the database (external API)
  not exists(callable.getBody()) and
  // Not a builtin function
  not callable instanceof BuiltinFunction and
  // Not in a test file for the classification
  not call.getFile() instanceof TestFile
select call, getPackageName(callable), getTypeName(callable), callable.getName(),
  "" as methodParameters, isSupported(callable), getPackageName(callable) as libraryName,
  "" as libraryVersion, getModeledMethodType(callable), getClassification(call), getKind(callable)
    `,
    frameworkModeQuery: `
/**
 * @name Exported API (Framework Mode)
 * @description Finds all exported functions and methods in Go code
 * @kind table
 * @id go/model-editor/exported-api-framework
 * @tags modeleditor endpoints framework-mode
 */

import go
import semmle.go.dataflow.ExternalFlow

/**
 * Gets the package name for a callable.
 */
string getPackageName(Function callable) {
  result = callable.getPackage().getPath()
}

/**
 * Gets the type name for a method's receiver, or empty string for functions.
 */
string getTypeName(Function callable) {
  if callable instanceof Method
  then result = callable.(Method).getReceiverBaseType().getName()
  else result = ""
}

/**
 * Gets the modeled method type if it's already modeled, or "none" otherwise.
 */
string getModeledMethodType(Function callable) {
  exists(string package, string type, string name |
    package = getPackageName(callable) and
    type = getTypeName(callable) and
    name = callable.getName()
  |
    sourceModel(package, type, _, name, _, _, _, _, _, _) and result = "source"
    or
    sinkModel(package, type, _, name, _, _, _, _, _, _) and result = "sink"
    or
    summaryModel(package, type, _, name, _, _, _, _, _, _) and result = "summary"
    or
    neutralModel(package, type, name, _, _, _) and result = "neutral"
  )
  or
  not exists(string package, string type, string name |
    package = getPackageName(callable) and
    type = getTypeName(callable) and
    name = callable.getName()
  |
    sourceModel(package, type, _, name, _, _, _, _, _, _) or
    sinkModel(package, type, _, name, _, _, _, _, _, _) or
    summaryModel(package, type, _, name, _, _, _, _, _, _) or
    neutralModel(package, type, name, _, _, _)
  ) and
  result = "none"
}

/**
 * Gets whether a callable is already modeled.
 */
boolean isSupported(Function callable) {
  if getModeledMethodType(callable) != "none" then result = true else result = false
}

/**
 * Gets the kind of callable - "method" or "function".
 */
string getKind(Function callable) {
  if callable instanceof Method then result = "method" else result = "function"
}

/**
 * Holds if the function is exported (public).
 * In Go, a name is exported if it begins with a capital letter.
 */
predicate isExported(Function callable) {
  callable.getName().regexpMatch("[A-Z].*")
}

from Function callable
where
  // Has a body (defined in the database)
  exists(callable.getBody()) and
  // Is exported (public API)
  isExported(callable) and
  // Not in a test file
  not callable.getFile() instanceof TestFile and
  // Not a builtin
  not callable instanceof BuiltinFunction
select callable, getPackageName(callable), getTypeName(callable), callable.getName(),
  "" as methodParameters, isSupported(callable), getPackageName(callable) as libraryName,
  getModeledMethodType(callable), getKind(callable)
    `,
    dependencies: {},
  },
};
