import type { AnalysisResult } from "@/types";

interface AnalysisResultProps {
  result: AnalysisResult;
}

export function AnalysisResultView({ result }: AnalysisResultProps) {
  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-gray-800">分析結果</h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <h3 className="font-semibold text-green-800 mb-2">
            強いタグ
          </h3>
          <div className="flex flex-wrap gap-2">
            {result.strongTags.map((tag) => (
              <span
                key={tag}
                className="text-sm px-2 py-1 bg-green-100 text-green-700 rounded-full border border-green-300"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
          <h3 className="font-semibold text-orange-800 mb-2">
            弱い・未活用タグ
          </h3>
          <div className="flex flex-wrap gap-2">
            {result.weakTags.map((tag) => (
              <span
                key={tag}
                className="text-sm px-2 py-1 bg-orange-100 text-orange-700 rounded-full border border-orange-300"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-semibold text-blue-800 mb-2">価格帯の分析</h3>
        <p className="text-sm text-blue-700">{result.priceAnalysis}</p>
      </div>

      <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
        <h3 className="font-semibold text-purple-800 mb-2">
          プラットフォームの気づき
        </h3>
        <p className="text-sm text-purple-700">{result.platformInsights}</p>
      </div>

      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <h3 className="font-semibold text-yellow-800 mb-2">
          次回作の仮説
        </h3>
        <p className="text-sm text-yellow-700 font-medium">
          {result.hypothesis}
        </p>
      </div>

      <div className="bg-rose-50 border border-rose-200 rounded-lg p-4">
        <h3 className="font-semibold text-rose-800 mb-2">
          次回作タイトル案・あらすじ
        </h3>
        <p className="text-sm text-rose-700 whitespace-pre-wrap">
          {result.synopsis}
        </p>
      </div>
    </div>
  );
}
