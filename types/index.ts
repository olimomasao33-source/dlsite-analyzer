export type Platform = "DLsite" | "FANZA" | "BOOTH" | "FANBOX";

export interface WorkData {
  id: string;
  title: string;
  platform: Platform;
  price: number;
  salesCount: number;
  tags: string[];
}

export interface AnalysisResult {
  strongTags: string[];
  weakTags: string[];
  priceAnalysis: string;
  platformInsights: string;
  hypothesis: string;
  synopsis: string;
}

export interface AnalyzeRequest {
  works: WorkData[];
}

export interface AnalyzeResponse {
  success: boolean;
  data?: AnalysisResult;
  error?: string;
}
