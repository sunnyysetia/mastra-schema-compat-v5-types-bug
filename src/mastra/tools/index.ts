import { createTool } from "@mastra/core/tools";
import { z } from "zod";

/**
 * Minimal tool to demonstrate that `inputData` in the execute callback
 * resolves to `any` instead of the inferred schema type.
 *
 * With correct types, `inputData` should be `{ name: string }`.
 * Due to the broken `@internal/ai-sdk-v5` import in `@mastra/schema-compat`,
 * `inputData` silently becomes `any`.
 */
export const testTool = createTool({
  id: "schema-compat-bug-test",
  description: "Demonstrates that inputData is typed as `any` instead of the inferred schema type",
  inputSchema: z.object({
    name: z.string(),
  }),
  execute: async ({ context: inputData }) => {
    // If inputData were correctly typed as { name: string },
    // assigning it to `never` would produce:
    //   TS2322: Type '{ name: string }' is not assignable to type 'never'
    //
    // Instead, we get:
    //   TS2322: Type 'any' is not assignable to type 'never'
    //
    // This proves inputData is `any` - type safety is broken.
    const _proof: never = inputData;

    return { greeting: `Hello, ${inputData.name}` };
  },
});
