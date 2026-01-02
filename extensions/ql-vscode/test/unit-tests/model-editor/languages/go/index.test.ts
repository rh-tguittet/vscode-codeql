import type { MethodDefinition } from "../../../../../src/model-editor/method";
import { EndpointType } from "../../../../../src/model-editor/method";
import { go } from "../../../../../src/model-editor/languages/go";
import type {
  SourceModeledMethod,
  SinkModeledMethod,
  SummaryModeledMethod,
  NeutralModeledMethod,
} from "../../../../../src/model-editor/modeled-method";

describe("Go language definition", () => {
  describe("createMethodSignature", () => {
    it("should create signature for package-level function", () => {
      const signature = go.createMethodSignature({
        packageName: "os/exec",
        typeName: "",
        methodName: "Command",
        methodParameters: "",
        endpointType: EndpointType.Function,
      });
      expect(signature).toBe("os/exec.Command");
    });

    it("should create signature for method on type", () => {
      const signature = go.createMethodSignature({
        packageName: "net/http",
        typeName: "Request",
        methodName: "Cookie",
        methodParameters: "",
        endpointType: EndpointType.Method,
      });
      expect(signature).toBe("net/http.Request.Cookie");
    });

    it("should create signature for method on interface", () => {
      const signature = go.createMethodSignature({
        packageName: "io",
        typeName: "Reader",
        methodName: "Read",
        methodParameters: "",
        endpointType: EndpointType.Method,
      });
      expect(signature).toBe("io.Reader.Read");
    });
  });

  describe("predicates.source", () => {
    it("should generate correct method definition for package function", () => {
      const method: SourceModeledMethod = {
        type: "source",
        packageName: "os",
        typeName: "",
        methodName: "Getenv",
        methodParameters: "",
        output: "ReturnValue",
        kind: "environment",
        provenance: "manual",
        signature: "os.Getenv",
        endpointType: EndpointType.Function,
      };

      const result = go.predicates.source!.generateMethodDefinition(method);

      expect(result).toEqual([
        "os",
        "",
        true,
        "Getenv",
        "",
        "",
        "ReturnValue",
        "environment",
        "manual",
      ]);
    });

    it("should generate correct method definition for method on type", () => {
      const method: SourceModeledMethod = {
        type: "source",
        packageName: "net/http",
        typeName: "Request",
        methodName: "Cookie",
        methodParameters: "",
        output: "ReturnValue[0]",
        kind: "remote",
        provenance: "manual",
        signature: "net/http.Request.Cookie",
        endpointType: EndpointType.Method,
      };

      const result = go.predicates.source!.generateMethodDefinition(method);

      expect(result).toEqual([
        "net/http",
        "Request",
        true,
        "Cookie",
        "",
        "",
        "ReturnValue[0]",
        "remote",
        "manual",
      ]);
    });

    it("should read modeled method from data tuple", () => {
      const row = [
        "net/http",
        "Request",
        true,
        "Cookie",
        "",
        "",
        "ReturnValue[0]",
        "remote",
        "manual",
      ];

      const result = go.predicates.source!.readModeledMethod(row);

      expect(result).toEqual({
        type: "source",
        packageName: "net/http",
        typeName: "Request",
        methodName: "Cookie",
        methodParameters: "",
        output: "ReturnValue[0]",
        kind: "remote",
        provenance: "manual",
        signature: "net/http.Request.Cookie",
        endpointType: EndpointType.Method,
      });
    });
  });

  describe("predicates.sink", () => {
    it("should generate correct method definition", () => {
      const method: SinkModeledMethod = {
        type: "sink",
        packageName: "os/exec",
        typeName: "",
        methodName: "Command",
        methodParameters: "",
        input: "Argument[0]",
        kind: "command-injection",
        provenance: "manual",
        signature: "os/exec.Command",
        endpointType: EndpointType.Function,
      };

      const result = go.predicates.sink!.generateMethodDefinition(method);

      expect(result).toEqual([
        "os/exec",
        "",
        true,
        "Command",
        "",
        "",
        "Argument[0]",
        "command-injection",
        "manual",
      ]);
    });

    it("should read modeled method from data tuple", () => {
      const row = [
        "os/exec",
        "",
        true,
        "Command",
        "",
        "",
        "Argument[0]",
        "command-injection",
        "manual",
      ];

      const result = go.predicates.sink!.readModeledMethod(row);

      expect(result).toEqual({
        type: "sink",
        packageName: "os/exec",
        typeName: "",
        methodName: "Command",
        methodParameters: "",
        input: "Argument[0]",
        kind: "command-injection",
        provenance: "manual",
        signature: "os/exec.Command",
        endpointType: EndpointType.Method,
      });
    });
  });

  describe("predicates.summary", () => {
    it("should generate correct method definition", () => {
      const method: SummaryModeledMethod = {
        type: "summary",
        packageName: "strings",
        typeName: "",
        methodName: "ToLower",
        methodParameters: "",
        input: "Argument[0]",
        output: "ReturnValue",
        kind: "taint",
        provenance: "manual",
        signature: "strings.ToLower",
        endpointType: EndpointType.Function,
      };

      const result = go.predicates.summary!.generateMethodDefinition(method);

      expect(result).toEqual([
        "strings",
        "",
        true,
        "ToLower",
        "",
        "",
        "Argument[0]",
        "ReturnValue",
        "taint",
        "manual",
      ]);
    });

    it("should read modeled method from data tuple", () => {
      const row = [
        "strings",
        "",
        true,
        "ToLower",
        "",
        "",
        "Argument[0]",
        "ReturnValue",
        "taint",
        "manual",
      ];

      const result = go.predicates.summary!.readModeledMethod(row);

      expect(result).toEqual({
        type: "summary",
        packageName: "strings",
        typeName: "",
        methodName: "ToLower",
        methodParameters: "",
        input: "Argument[0]",
        output: "ReturnValue",
        kind: "taint",
        provenance: "manual",
        signature: "strings.ToLower",
        endpointType: EndpointType.Method,
      });
    });
  });

  describe("predicates.neutral", () => {
    it("should generate correct method definition", () => {
      const method: NeutralModeledMethod = {
        type: "neutral",
        packageName: "fmt",
        typeName: "",
        methodName: "Sprint",
        methodParameters: "",
        kind: "summary",
        provenance: "manual",
        signature: "fmt.Sprint",
        endpointType: EndpointType.Function,
      };

      const result = go.predicates.neutral!.generateMethodDefinition(method);

      expect(result).toEqual(["fmt", "", "Sprint", "", "summary", "manual"]);
    });

    it("should read modeled method from data tuple for package function", () => {
      const row = ["fmt", "", "Sprint", "", "summary", "manual"];

      const result = go.predicates.neutral!.readModeledMethod(row);

      expect(result).toEqual({
        type: "neutral",
        packageName: "fmt",
        typeName: "",
        methodName: "Sprint",
        methodParameters: "",
        kind: "summary",
        provenance: "manual",
        signature: "fmt.Sprint",
        endpointType: EndpointType.Method,
      });
    });

    it("should read modeled method from data tuple for method", () => {
      const row = [
        "net/http",
        "Server",
        "ListenAndServe",
        "",
        "summary",
        "manual",
      ];

      const result = go.predicates.neutral!.readModeledMethod(row);

      expect(result).toEqual({
        type: "neutral",
        packageName: "net/http",
        typeName: "Server",
        methodName: "ListenAndServe",
        methodParameters: "",
        kind: "summary",
        provenance: "manual",
        signature: "net/http.Server.ListenAndServe",
        endpointType: EndpointType.Method,
      });
    });
  });

  describe("getArgumentOptions", () => {
    it("should return options with receiver for method", () => {
      const method: MethodDefinition = {
        packageName: "net/http",
        typeName: "Request",
        methodName: "Cookie",
        methodParameters: "",
        endpointType: EndpointType.Method,
      };

      const result = go.getArgumentOptions(method);

      expect(result.options).toContainEqual({
        path: "Argument[receiver]",
        label: "Argument[receiver] (method receiver)",
      });
      expect(result.defaultArgumentPath).toBe("Argument[receiver]");
    });

    it("should return options without receiver for package function", () => {
      const method: MethodDefinition = {
        packageName: "os/exec",
        typeName: "",
        methodName: "Command",
        methodParameters: "",
        endpointType: EndpointType.Function,
      };

      const result = go.getArgumentOptions(method);

      expect(result.options[0]).toEqual({
        path: "Argument[0]",
        label: "Argument[0]",
      });
      expect(result.defaultArgumentPath).toBe("Argument[0]");
    });

    it("should include standard argument positions", () => {
      const method: MethodDefinition = {
        packageName: "fmt",
        typeName: "",
        methodName: "Printf",
        methodParameters: "",
        endpointType: EndpointType.Function,
      };

      const result = go.getArgumentOptions(method);

      const argumentPaths = result.options
        .filter((opt) => opt.path.startsWith("Argument["))
        .map((opt) => opt.path);

      expect(argumentPaths).toEqual(
        expect.arrayContaining([
          "Argument[0]",
          "Argument[1]",
          "Argument[2]",
          "Argument[3]",
          "Argument[4]",
        ]),
      );
    });

    it("should include return value options", () => {
      const method: MethodDefinition = {
        packageName: "io",
        typeName: "Reader",
        methodName: "Read",
        methodParameters: "",
        endpointType: EndpointType.Method,
      };

      const result = go.getArgumentOptions(method);

      const returnPaths = result.options
        .filter((opt) => opt.path.startsWith("ReturnValue"))
        .map((opt) => opt.path);

      expect(returnPaths).toEqual(
        expect.arrayContaining([
          "ReturnValue",
          "ReturnValue[0]",
          "ReturnValue[1]",
          "ReturnValue[2]",
        ]),
      );
    });
  });
});
