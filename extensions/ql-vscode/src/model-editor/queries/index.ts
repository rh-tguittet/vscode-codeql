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
 * @kind problem
 * @id go/model-editor/external-api-usage-application
 * @tags model-editor
 */

// TODO: Implement CodeQL query to find external API usages
// This query should return tuples with the following columns:
// 1. usage (entity) - the call/usage location
// 2. packageName (string) - e.g., "net/http"
// 3. typeName (string) - e.g., "Request" or "" for package functions
// 4. methodName (string) - e.g., "Cookie"
// 5. methodParameters (string) - always "" for Go
// 6. supported (boolean) - is this method already modeled?
// 7. libraryName (string) - e.g., "net/http"
// 8. libraryVersion (string) - always "" (no go.mod parsing)
// 9. type (string) - "source", "sink", "summary", "neutral", or "none"
// 10. classification (string) - "source", "test", "generated", or "unknown"
// 11. kind (string) - "method" or "function"

import go

// Placeholder - requires CodeQL implementation
select "TODO: Implement Go application mode query"
    `,
    frameworkModeQuery: `
/**
 * @name Exported API (Framework Mode)
 * @description Finds all exported functions and methods in Go code
 * @kind problem
 * @id go/model-editor/exported-api-framework
 * @tags model-editor
 */

// TODO: Implement CodeQL query to find exported APIs
// This query should return tuples with the following columns:
// 1. method (entity) - the function/method entity
// 2. packageName (string) - e.g., "net/http"
// 3. typeName (string) - e.g., "Request" or "" for package functions
// 4. methodName (string) - e.g., "Cookie"
// 5. methodParameters (string) - always "" for Go
// 6. supported (boolean) - is this method already modeled?
// 7. libraryName (string) - e.g., "net/http"
// 8. type (string) - "source", "sink", "summary", "neutral", or "none"
// 9. kind (string) - "method" or "function"

import go

// Placeholder - requires CodeQL implementation
select "TODO: Implement Go framework mode query"
    `,
    dependencies: {},
  },
};
