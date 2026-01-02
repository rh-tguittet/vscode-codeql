import type { ModelsAsDataLanguage } from "../models-as-data";
import type { Provenance } from "../../modeled-method";
import type { DataTuple } from "../../model-extension-file";
import { sharedExtensiblePredicates, sharedKinds } from "../shared";
import type { MethodArgument } from "../../method";
import { EndpointType } from "../../method";

/**
 * Creates a method signature from a data tuple row.
 * Go format: "package.TypeName.MethodName" or "package.FunctionName"
 *
 * @param row The data tuple row from the model
 * @returns The method signature string
 */
function readRowToMethod(row: DataTuple[]): string {
  const packageName = row[0] as string;
  const typeName = row[1] as string;
  const methodName = row[3] as string;

  if (typeName) {
    return `${packageName}.${typeName}.${methodName}`;
  }
  return `${packageName}.${methodName}`;
}

/**
 * Go language definition for models-as-data.
 *
 * Go uses a simplified signature format compared to Java:
 * - Package: Full import path (e.g., "net/http", "os/exec")
 * - Type: Type name for methods, empty string for package-level functions
 * - Subtypes: Always true to match interfaces and embedded types
 * - Signature: Always empty (Go doesn't use parameter signatures in models)
 * - Ext: Always empty
 *
 * Examples:
 * - Package function: ["os/exec", "", true, "Command", "", "", ...]
 * - Method: ["net/http", "Request", true, "Cookie", "", "", ...]
 */
export const go: ModelsAsDataLanguage = {
  /**
   * Creates a method signature for Go.
   * Format: "package/path.TypeName.MethodName" or "package/path.FunctionName"
   */
  createMethodSignature: ({ packageName, typeName, methodName }) => {
    if (typeName) {
      return `${packageName}.${typeName}.${methodName}`;
    }
    return `${packageName}.${methodName}`;
  },

  predicates: {
    source: {
      extensiblePredicate: sharedExtensiblePredicates.source,
      supportedKinds: sharedKinds.source,
      // Go sourceModel: package, type, subtypes, name, signature, ext, output, kind, provenance
      generateMethodDefinition: (method) => [
        method.packageName,
        method.typeName || "",
        true, // subtypes - always true for Go to match interfaces and embeddings
        method.methodName,
        "", // signature - always empty for Go
        "", // ext - always empty
        method.output,
        method.kind,
        method.provenance,
      ],
      readModeledMethod: (row) => ({
        type: "source",
        output: row[6] as string,
        kind: row[7] as string,
        provenance: row[8] as Provenance,
        signature: readRowToMethod(row),
        endpointType: EndpointType.Method,
        packageName: row[0] as string,
        typeName: (row[1] as string) || "",
        methodName: row[3] as string,
        methodParameters: "", // Go doesn't use parameter signatures in models
      }),
    },

    sink: {
      extensiblePredicate: sharedExtensiblePredicates.sink,
      supportedKinds: [
        ...sharedKinds.sink,
        // Go-specific sink kinds
        "jwt",
      ],
      // Go sinkModel: package, type, subtypes, name, signature, ext, input, kind, provenance
      generateMethodDefinition: (method) => [
        method.packageName,
        method.typeName || "",
        true,
        method.methodName,
        "",
        "",
        method.input,
        method.kind,
        method.provenance,
      ],
      readModeledMethod: (row) => ({
        type: "sink",
        input: row[6] as string,
        kind: row[7] as string,
        provenance: row[8] as Provenance,
        signature: readRowToMethod(row),
        endpointType: EndpointType.Method,
        packageName: row[0] as string,
        typeName: (row[1] as string) || "",
        methodName: row[3] as string,
        methodParameters: "",
      }),
    },

    summary: {
      extensiblePredicate: sharedExtensiblePredicates.summary,
      supportedKinds: sharedKinds.summary,
      // Go summaryModel: package, type, subtypes, name, signature, ext, input, output, kind, provenance
      generateMethodDefinition: (method) => [
        method.packageName,
        method.typeName || "",
        true,
        method.methodName,
        "",
        "",
        method.input,
        method.output,
        method.kind,
        method.provenance,
      ],
      readModeledMethod: (row) => ({
        type: "summary",
        input: row[6] as string,
        output: row[7] as string,
        kind: row[8] as string,
        provenance: row[9] as Provenance,
        signature: readRowToMethod(row),
        endpointType: EndpointType.Method,
        packageName: row[0] as string,
        typeName: (row[1] as string) || "",
        methodName: row[3] as string,
        methodParameters: "",
      }),
    },

    neutral: {
      extensiblePredicate: sharedExtensiblePredicates.neutral,
      supportedKinds: sharedKinds.neutral,
      // Go neutralModel: package, type, name, signature, kind, provenance
      generateMethodDefinition: (method) => [
        method.packageName,
        method.typeName || "",
        method.methodName,
        "",
        method.kind,
        method.provenance,
      ],
      readModeledMethod: (row) => ({
        type: "neutral",
        kind: row[4] as string,
        provenance: row[5] as Provenance,
        signature: row[1]
          ? `${row[0]}.${row[1]}.${row[2]}`
          : `${row[0]}.${row[2]}`,
        endpointType: EndpointType.Method,
        packageName: row[0] as string,
        typeName: (row[1] as string) || "",
        methodName: row[2] as string,
        methodParameters: "",
      }),
    },
  },

  /**
   * Returns argument options for Go methods.
   * Go uses: Argument[receiver], Argument[0..n], ReturnValue[0..n]
   *
   * Since we don't have access to the actual function signature with parameter
   * counts, we provide a standard set of common options.
   */
  getArgumentOptions: (method) => {
    const options: MethodArgument[] = [];

    // If it has a type, it might be a method with a receiver
    if (method.typeName) {
      options.push({
        path: "Argument[receiver]",
        label: "Argument[receiver] (method receiver)",
      });
    }

    // Add standard argument positions (0-4 covers most common cases)
    for (let i = 0; i < 5; i++) {
      options.push({
        path: `Argument[${i}]`,
        label: `Argument[${i}]`,
      });
    }

    // Add return value options
    options.push(
      { path: "ReturnValue", label: "ReturnValue (first return value)" },
      { path: "ReturnValue[0]", label: "ReturnValue[0]" },
      { path: "ReturnValue[1]", label: "ReturnValue[1]" },
      { path: "ReturnValue[2]", label: "ReturnValue[2]" },
    );

    return {
      options,
      defaultArgumentPath: method.typeName
        ? "Argument[receiver]"
        : "Argument[0]",
    };
  },
};
