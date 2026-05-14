import Anthropic from "@anthropic-ai/sdk";
import type { NextRequest } from "next/server";
import type { AnalyzeRequest, AnalysisResult } from "@/types";

export const dynamic = "force-dynamic";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const SYSTEM_PROMPT = `あなたは同人コンテンツの売上データを分析する専門家です。
クリエイターの作品データを分析し、次回作に向けた具体的な仮説を提供します。`;

const ANALYSIS_TOOL: Anthropic.Tool = {
  name: "provide_analysis",
  description: "売上データの分析結果を構造化して提供する",
  input_schema: {
    type: "object" as const,
    properties: {
      strongTags: {
        type: "array",
        items: { type: "string" },
        description: "売上への貢献度が高いタグ（最大5つ）",
      },
      weakTags: {
        type: "array",
        items: { type: "string" },
        description: "未活用または弱いタグ（最大3つ）",
      },
      priceAnalysis: {
        type: "string",
        description: "価格帯の分析（2〜3文）",
      },
      platformInsights: {
        type: "string",
        description: "プラットフォームの気づき（1〜2文）",
      },
      hypothesis: {
        type: "string",
        description: "次回作の具体的な仮説（1〜2文）",
      },
    },
    required: [
      "strongTags",
      "weakTags",
      "priceAnalysis",
      "platformInsights",
      "hypothesis",
    ],
  },
};

function buildUserPrompt(works: AnalyzeRequest["works"]): string {
  const worksText = works
    .map(
      (w, i) =>
        `作品${i + 1}: "${w.title}"
  プラットフォーム: ${w.platform}
  価格: ${w.price}円
  販売数: ${w.salesCount}本
  タグ: ${w.tags.join(", ")}`
    )
    .join("\n\n");

  return `以下の作品データを分析してください:\n\n${worksText}`;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as AnalyzeRequest;

    if (!body.works || body.works.length === 0) {
      return Response.json(
        { success: false, error: "作品データが必要です" },
        { status: 400 }
      );
    }

    const message = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 1024,
      system: SYSTEM_PROMPT,
      tools: [ANALYSIS_TOOL],
      tool_choice: { type: "tool", name: "provide_analysis" },
      messages: [
        {
          role: "user",
          content: buildUserPrompt(body.works),
        },
      ],
    });

    const toolUse = message.content.find((c) => c.type === "tool_use");
    if (!toolUse || toolUse.type !== "tool_use") {
      throw new Error("分析ツールの呼び出しに失敗しました");
    }

    const analysisResult = toolUse.input as AnalysisResult;

    return Response.json({ success: true, data: analysisResult });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "分析中にエラーが発生しました";
    return Response.json({ success: false, error: message }, { status: 500 });
  }
}
