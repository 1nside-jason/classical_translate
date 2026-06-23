type ChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

const DEEPSEEK_BASE_URL =
  process.env.DEEPSEEK_BASE_URL?.replace(/\/$/, "") ?? "https://api.deepseek.com";
const DEEPSEEK_MODEL = process.env.DEEPSEEK_MODEL ?? "deepseek-chat";

export async function createChatCompletion(input: {
  apiKey: string;
  model: string;
  messages: ChatMessage[];
}) {
  const apiKey = input.apiKey.trim();

  if (!apiKey) {
    throw new Error("未检测到 DeepSeek API Key，请先在页面中填写。");
  }

  const response = await fetch(`${DEEPSEEK_BASE_URL}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: input.model || DEEPSEEK_MODEL,
      temperature: 0.4,
      response_format: {
        type: "json_object",
      },
      messages: input.messages,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`DeepSeek 请求失败：${response.status} ${errorText}`);
  }

  const data = (await response.json()) as {
    choices?: Array<{
      message?: {
        content?: string;
      };
    }>;
  };

  const content = data.choices?.[0]?.message?.content;

  if (!content) {
    throw new Error("DeepSeek 未返回有效内容。");
  }

  return content;
}
