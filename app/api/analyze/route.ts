import Anthropic from "@anthropic-ai/sdk";
import type { NextRequest } from "next/server";
import type { AnalyzeRequest, AnalysisResult } from "@/types";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const SYSTEM_PROMPT = `あなたは同人コンテンツの売上データを分析する専門家です。
クリエイターの作品データを分析し、次回作に向けた具体的な仮説を提供します。

必ず以下のJSON形式のみで返答してください（余分なテキスト不要）:
{
  "strongTags": ["タグ1", "タグ2"],
  "weakTags": ["タグ1"],
  "priceAnalysis": "価格帯の分析テキスト",
  "platformInsights": "プラットフォームの気づきテキスト",
  "hypothesis": "次回作の仮説テキスト"
}

- strongTags: 最大5つ（売上への貢献度が高いタグ）
- weakTags: 最大3つ（未活用または弱いタグ）
- priceAnalysis: 2〜3文
- platformInsights: 1〜2文
- hypothesis: 具体的に1〜2文`;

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
      model: "claude-sonnet-4-20250514",
      max_tokens: 1024,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: buildUserPrompt(body.works),
        },
      ],
    });

    const content = message.content[0];
    if (content.type !== "text") {
      throw new Error("Unexpected response type from API");
    }

    const jsonMatch = content.text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("APIレスポンスからJSONを抽出できませんでした");
    const analysisResult = JSON.parse(jsonMatch[0]) as AnalysisResult;

    return Response.json({ success: true, data: analysisResult });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "分析中にエラーが発生しました";
    return Response.json({ success: false, error: message }, { status: 500 });
  }
}
