import Anthropic from "@anthropic-ai/sdk";
import type { NextRequest } from "next/server";
import type { AnalyzeRequest, AnalysisResult } from "@/types";

export const dynamic = "force-dynamic";

const RATE_LIMIT = 5;
const WINDOW_MS = 60 * 60 * 1000; // 1時間
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const record = rateLimitMap.get(ip);
  if (!record || now > record.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return true;
  }
  if (record.count >= RATE_LIMIT) return false;
  record.count++;
  return true;
}

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const DLSITE_TRENDS = `
【DLsite 2025年人気ジャンル・トレンドデータ】
音声作品トップジャンル（販売数順）:
1. バイノーラル/立体音響ASMR（耳かき・囁き・環境音）
2. シチュエーションボイス（彼氏彼女系・日常密着）
3. 催眠音声（服従・洗脳系）
4. オナサポ（実用系・指示あり）
5. NTR/寝取られ（夫婦・カップル設定）
6. 孕ませ・子作り
7. 調教・奴隷
8. おねショタ（年上女性×少年）

価格帯別傾向:
- 330〜550円: 入門層・試し買い。販売数は多いが単価低
- 660〜880円: 最も販売数と収益のバランスが良いゾーン
- 1,100〜1,320円: コア層向け。長尺・高品質に需要
- 1,650円以上: ニッチ特化・シリーズ物のみ成立

伸びているフォーマット:
- 長尺（60分以上）: リピート再生・睡眠用需要
- シリーズ化: ファン固定化・次作購入率向上
- 複合タグ: 単一より「ASMR×催眠」「耳かき×彼女」等の組み合わせが強い
`;

const SYSTEM_PROMPT = `あなたはDLsite同人コンテンツの売上データ分析と次回作企画の専門家です。
クリエイターの実績データとDLsiteのトレンドを組み合わせて、ChatGPTにはできない具体的な分析と企画を提供します。

${DLSITE_TRENDS}`;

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
        description: "次回作の具体的な仮説（DLsiteトレンドを踏まえて1〜2文）",
      },
      synopsis: {
        type: "string",
        description: "次回作のタイトル案とあらすじ（タイトル1案＋あらすじ2〜3文。DLsite人気ジャンルと自分の強みタグを掛け合わせた具体的な内容）",
      },
    },
    required: [
      "strongTags",
      "weakTags",
      "priceAnalysis",
      "platformInsights",
      "hypothesis",
      "synopsis",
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
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0] ?? "unknown";
    if (!checkRateLimit(ip)) {
      return Response.json(
        { success: false, error: "1時間あたりの利用上限（5回）に達しました。しばらく待ってから再試行してください。" },
        { status: 429 }
      );
    }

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
