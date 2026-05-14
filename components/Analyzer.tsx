"use client";

import { useState } from "react";
import { WorkFormList, createEmptyWork } from "./WorkForm";
import { AnalysisResultView } from "./AnalysisResult";
import type { WorkData, AnalysisResult } from "@/types";

export function Analyzer() {
  const [works, setWorks] = useState<WorkData[]>([createEmptyWork()]);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const validWorks = works.filter((w) => w.title.trim());
    if (validWorks.length === 0) {
      setError("少なくとも1つの作品タイトルを入力してください");
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ works: validWorks }),
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error ?? "分析に失敗しました");
      }

      setResult(data.data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "予期しないエラーが発生しました"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      <form onSubmit={handleSubmit} className="space-y-6">
        <WorkFormList works={works} onChange={setWorks} />

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold rounded-lg transition-colors flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              分析中...
            </>
          ) : (
            "AI分析を実行"
          )}
        </button>
      </form>

      {result && <AnalysisResultView result={result} />}
    </div>
  );
}
