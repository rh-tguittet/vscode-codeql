import type { Query } from "./query";
import { QueryLanguage } from "../../common/query-language";

export const fetchExternalApiQueries: Partial<Record<QueryLanguage, Query>> = {
  // Right now, there are no bundled queries. However, if we're adding a new
  // language for the model editor, we can add the query here.
  [QueryLanguage.Go]: {
    applicationModeQuery: `
/**
 * @name Fetch endpoints for use in the model editor (application mode)
 * @description A list of 3rd party endpoints (methods and functions) used in the codebase. Excludes test and generated code.
 * @kind table
 * @id go/utils/modeleditor/application-mode-endpoints
 * @tags modeleditor endpoints application-mode
 */

import go
import semmle.go.dataflow.ExternalFlow
import semmle.go.dataflow.FlowSummary

/**
 * A callable (function or method) that represents an API endpoint.
 */
class Endpoint extends Function {
  Endpoint() {
    // Exclude builtin functions
    not this instanceof BuiltinFunction
  }

  /** Gets the package name of this endpoint. */
  string getPackageName() { result = this.getPackage().getPath() }

  /** Gets the type name of this endpoint (for methods) or empty string (for functions). */
  string getTypeName() {
    if this instanceof Method
    then result = this.(Method).getReceiverBaseType().getName()
    else result = ""
  }

  /** Gets the parameter types as a string (currently always empty for Go). */
  string getParameterTypes() { result = "" }

  /** Holds if this endpoint has a flow summary. */
  predicate hasSummary() { this = any(SummarizedCallable sc).asFunction() }

  /** Holds if this endpoint is a known source. */
  predicate isSource() {
    exists(string package, string type, string name |
      package = this.getPackageName() and
      type = this.getTypeName() and
      name = this.getName() and
      sourceModel(package, type, _, name, _, _, _, _, _, _)
    )
  }

  /** Holds if this endpoint is a known sink. */
  predicate isSink() {
    exists(string package, string type, string name |
      package = this.getPackageName() and
      type = this.getTypeName() and
      name = this.getName() and
      sinkModel(package, type, _, name, _, _, _, _, _, _)
    )
  }

  /** Holds if this endpoint is a known neutral. */
  predicate isNeutral() {
    exists(string package, string type, string name |
      package = this.getPackageName() and
      type = this.getTypeName() and
      name = this.getName() and
      neutralModel(package, type, name, _, _, _)
    )
  }

  /**
   * Holds if this endpoint is supported by existing CodeQL libraries,
   * that is, it is either a recognized source, sink, neutral, or has a flow summary.
   */
  predicate isSupported() {
    this.hasSummary() or this.isSource() or this.isSink() or this.isNeutral()
  }
}

/**
 * An endpoint that is called from the codebase but is not defined in the codebase.
 */
class ExternalEndpoint extends Endpoint {
  ExternalEndpoint() {
    // The endpoint is not defined in the source code (external library)
    not exists(this.getFuncDecl().getBody())
  }
}

/** Gets a call to the given external endpoint. */
DataFlow::CallNode getAUsage(ExternalEndpoint endpoint) {
  result.getACalleeIncludingExternals().asFunction() = endpoint
}

/** Gets the boolean value indicating if the endpoint is supported. */
boolean isSupported(ExternalEndpoint endpoint) {
  if endpoint.isSupported() then result = true else result = false
}

/** Gets the type of support for the endpoint. */
string supportedType(ExternalEndpoint endpoint) {
  endpoint.isSink() and result = "sink"
  or
  endpoint.isSource() and result = "source"
  or
  endpoint.hasSummary() and result = "summary"
  or
  endpoint.isNeutral() and result = "neutral"
  or
  not endpoint.isSupported() and result = ""
}

/** Gets the classification of the usage. */
string usageClassification(DataFlow::CallNode usage) {
  usage.getFile() instanceof TestFile and result = "test"
  or
  usage.getFile().getAbsolutePath().matches("%/generated/%") and result = "generated"
  or
  not usage.getFile() instanceof TestFile and
  not usage.getFile().getAbsolutePath().matches("%/generated/%") and
  result = "source"
}

/** Gets the kind of endpoint. */
string getKind(ExternalEndpoint endpoint) {
  if endpoint instanceof Method then result = "method" else result = "function"
}

from ExternalEndpoint endpoint, DataFlow::CallNode usage, boolean supported, string type, string classification
where
  usage = getAUsage(endpoint) and
  supported = isSupported(endpoint) and
  type = supportedType(endpoint) and
  classification = usageClassification(usage)
select usage, endpoint.getPackageName(), endpoint.getTypeName(), endpoint.getName(),
  endpoint.getParameterTypes(), supported, endpoint.getPackageName(), "", type, classification,
  getKind(endpoint)
    `,
    frameworkModeQuery: `
/**
 * @name Fetch endpoints for use in the model editor (framework mode)
 * @description A list of endpoints accessible (methods and functions) for consumers of the library. Excludes test and generated code.
 * @kind table
 * @id go/utils/modeleditor/framework-mode-endpoints
 * @tags modeleditor endpoints framework-mode
 */

import go
import semmle.go.dataflow.ExternalFlow
import semmle.go.dataflow.FlowSummary

/**
 * A callable (function or method) that represents an API endpoint.
 */
class Endpoint extends Function {
  Endpoint() {
    // Exclude builtin functions
    not this instanceof BuiltinFunction
  }

  /** Gets the package name of this endpoint. */
  string getPackageName() { result = this.getPackage().getPath() }

  /** Gets the type name of this endpoint (for methods) or empty string (for functions). */
  string getTypeName() {
    if this instanceof Method
    then result = this.(Method).getReceiverBaseType().getName()
    else result = ""
  }

  /** Gets the parameter types as a string (currently always empty for Go). */
  string getParameterTypes() { result = "" }

  /** Holds if this endpoint has a flow summary. */
  predicate hasSummary() { this = any(SummarizedCallable sc).asFunction() }

  /** Holds if this endpoint is a known source. */
  predicate isSource() {
    exists(string package, string type, string name |
      package = this.getPackageName() and
      type = this.getTypeName() and
      name = this.getName() and
      sourceModel(package, type, _, name, _, _, _, _, _, _)
    )
  }

  /** Holds if this endpoint is a known sink. */
  predicate isSink() {
    exists(string package, string type, string name |
      package = this.getPackageName() and
      type = this.getTypeName() and
      name = this.getName() and
      sinkModel(package, type, _, name, _, _, _, _, _, _)
    )
  }

  /** Holds if this endpoint is a known neutral. */
  predicate isNeutral() {
    exists(string package, string type, string name |
      package = this.getPackageName() and
      type = this.getTypeName() and
      name = this.getName() and
      neutralModel(package, type, name, _, _, _)
    )
  }

  /**
   * Holds if this endpoint is supported by existing CodeQL libraries,
   * that is, it is either a recognized source, sink, neutral, or has a flow summary.
   */
  predicate isSupported() {
    this.hasSummary() or this.isSource() or this.isSink() or this.isNeutral()
  }
}

/**
 * An endpoint that is defined in source code and is exported (public).
 */
class PublicEndpointFromSource extends Endpoint {
  PublicEndpointFromSource() {
    // Has a body (defined in source code)
    exists(this.getFuncDecl().getBody()) and
    // Is exported (name starts with capital letter)
    this.getName().regexpMatch("[A-Z].*") and
    // Not in a test file
    not this.getFuncDecl().getFile() instanceof TestFile
  }
}

/** Gets the boolean value indicating if the endpoint is supported. */
boolean isSupported(PublicEndpointFromSource endpoint) {
  if endpoint.isSupported() then result = true else result = false
}

/** Gets the type of support for the endpoint. */
string supportedType(PublicEndpointFromSource endpoint) {
  endpoint.isSink() and result = "sink"
  or
  endpoint.isSource() and result = "source"
  or
  endpoint.hasSummary() and result = "summary"
  or
  endpoint.isNeutral() and result = "neutral"
  or
  not endpoint.isSupported() and result = ""
}

/** Gets the kind of endpoint. */
string getKind(PublicEndpointFromSource endpoint) {
  if endpoint instanceof Method then result = "method" else result = "function"
}

from PublicEndpointFromSource endpoint, boolean supported, string type
where
  supported = isSupported(endpoint) and
  type = supportedType(endpoint)
select endpoint, endpoint.getPackageName(), endpoint.getTypeName(), endpoint.getName(),
  endpoint.getParameterTypes(), supported,
  endpoint.getFuncDecl().getFile().getBaseName(), type, getKind(endpoint)
    `,
    dependencies: {},
  },
};
