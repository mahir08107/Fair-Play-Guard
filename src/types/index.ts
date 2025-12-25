// Contract analysis types
export interface ContractIssue {
  severity: 'high' | 'medium';
  topic: 'Refunds' | 'Cancellation' | 'Privacy' | 'Liability' | 'Fees' | 'Terms';
  promise: string;
  the_sting: string;
  explanation: string;
  risk_score: number;
}

export interface AnalysisResult {
  issues: ContractIssue[];
  fairnessScore: number;
  riskLevel: 'low' | 'medium' | 'high';
  analyzedAt: Date;
}

export interface Audit {
  id: string;
  userId: string;
  fileName: string;
  contractText: string;
  analysis: AnalysisResult;
  createdAt: Date;
}

export interface User {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}
