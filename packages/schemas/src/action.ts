import { z } from "zod";

export const AgentActionSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("tool_call"),
    tool: z.string().min(1),
    args: z.record(z.string(), z.unknown()),
  }),
  z.object({
    type: z.literal("board_post"),
    text: z.string().min(1),
  }),
  z.object({
    type: z.literal("done"),
    summary: z.string().min(1).optional(),
  }),
]);
export type AgentAction = z.infer<typeof AgentActionSchema>;
