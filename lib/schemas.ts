import { z } from "zod";

export const directionSchema = z.enum([
  "modern-to-classical",
  "classical-to-modern",
]);

export const styleSchema = z.enum(["conservative", "balanced", "playful"]);
export const modelSchema = z.enum(["deepseek-v4-flash", "deepseek-v4-pro"]);
export const templateSchema = z.enum([
  "default",
  "edict",
  "memorial",
  "chronicle",
  "proclamation",
]);

export const semanticFrameSchema = z.object({
  topic: z.string(),
  intent: z.string(),
  tone: z.string(),
  facts: z.array(z.string()).default([]),
  constraints: z.array(z.string()).default([]),
});

export const transformRequestSchema = z.object({
  text: z.string().trim().min(1, "请输入文本").max(3000, "文本过长，请缩短后重试"),
  direction: directionSchema,
  style: styleSchema,
  model: modelSchema,
  template: templateSchema,
  apiKey: z
    .string()
    .trim()
    .min(1, "请先填写 DeepSeek API Key")
    .max(200, "API Key 长度异常，请检查后重试"),
});

export const generatedTransformSchema = z.object({
  transformedText: z.string().min(1),
  notes: z.string().default(""),
});

export const evaluationSchema = z.object({
  consistencyScore: z.number().min(0).max(100),
  consistencyComment: z.string(),
});

export type TransformDirection = z.infer<typeof directionSchema>;
export type StylePreset = z.infer<typeof styleSchema>;
export type ModelPreset = z.infer<typeof modelSchema>;
export type TemplatePreset = z.infer<typeof templateSchema>;
export type SemanticFrame = z.infer<typeof semanticFrameSchema>;
export type TransformRequest = z.infer<typeof transformRequestSchema>;
