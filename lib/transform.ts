import {
  evaluationSchema,
  generatedTransformSchema,
  semanticFrameSchema,
  type ModelPreset,
  type StylePreset,
  type TemplatePreset,
  type TransformDirection,
} from "@/lib/schemas";
import {
  buildEvaluationPrompt,
  buildFramePrompt,
  buildTransformPrompt,
} from "@/lib/prompts";
import { createChatCompletion } from "@/lib/deepseek";

function runJsonPrompt<T>(prompt: string, schema: { parse: (value: unknown) => T }) {
  return async (apiKey: string, model: ModelPreset) => {
    const content = await createChatCompletion({
      apiKey,
      model,
      messages: [
        {
          role: "system",
          content: "你是一个严谨的 JSON 输出助手。所有回答都必须是合法 JSON。",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
    });

    const parsed = JSON.parse(content) as unknown;
    return schema.parse(parsed);
  };
}

export async function transformText(input: {
  text: string;
  direction: TransformDirection;
  style: StylePreset;
  model: ModelPreset;
  template: TemplatePreset;
  apiKey: string;
}) {
  const frame = await runJsonPrompt(
    buildFramePrompt(input.text, input.direction),
    semanticFrameSchema,
  )(input.apiKey, input.model);

  const transformed = await runJsonPrompt(
    buildTransformPrompt({
      text: input.text,
      frame,
      direction: input.direction,
      style: input.style,
      template: input.template,
    }),
    generatedTransformSchema,
  )(input.apiKey, input.model);

  const reverseDirection: TransformDirection =
    input.direction === "modern-to-classical"
      ? "classical-to-modern"
      : "modern-to-classical";

  const roundtrip = await runJsonPrompt(
    buildTransformPrompt({
      text: transformed.transformedText,
      frame,
      direction: reverseDirection,
      style: "conservative",
      template: "default",
    }),
    generatedTransformSchema,
  )(input.apiKey, input.model);

  const evaluation = await runJsonPrompt(
    buildEvaluationPrompt({
      sourceText: input.text,
      transformedText: transformed.transformedText,
      roundtripText: roundtrip.transformedText,
      direction: input.direction,
    }),
    evaluationSchema,
  )(input.apiKey, input.model);

  return {
    transformedText: transformed.transformedText,
    roundtripText: roundtrip.transformedText,
    consistencyScore: evaluation.consistencyScore,
    consistencyComment: evaluation.consistencyComment,
    semanticFrame: frame,
  };
}
