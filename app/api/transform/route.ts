import { NextResponse } from "next/server";
import { transformRequestSchema } from "@/lib/schemas";
import { transformText } from "@/lib/transform";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = transformRequestSchema.parse(body);
    const result = await transformText(parsed);

    return NextResponse.json({
      ok: true,
      ...parsed,
      ...result,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "服务异常，请稍后重试。";

    return NextResponse.json(
      {
        ok: false,
        error: message,
      },
      { status: 500 },
    );
  }
}
