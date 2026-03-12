import { Mastra } from "@mastra/core/mastra";
import { testTool } from "./tools";

export const mastra = new Mastra({
  tools: { testTool },
});
