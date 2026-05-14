import { Analyzer } from "@/components/Analyzer";

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">
            DLsite売上タグ分析ツール
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            作品データを入力してAIによる次回作の仮説を取得
          </p>
        </div>
        <Analyzer />
      </div>
    </main>
  );
}
