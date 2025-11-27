export interface Transaction {
  id: string;
  amount: number;
  currency: string;
  merchant: string;
  timestamp: string;
  ip_address: string;
  device_id: string;
  user_id: string;
  location: string;
  category: string;
}

export interface FraudRule {
  id: string;
  name: string;
  description: string;
  codeSnippet: string; // The generated Python/JS code
  severity: 'low' | 'medium' | 'high' | 'critical';
  enabled: boolean;
  logic: string; // Natural language logic
}

export interface AnalysisResult {
  transactionId: string;
  isFraud: boolean;
  riskScore: number; // 0-100
  reasons: string[];
  triggeredRules: string[];
}

export type ViewState = 'dashboard' | 'builder' | 'simulator' | 'export';
