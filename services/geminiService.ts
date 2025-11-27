import { GoogleGenAI, Type, Schema } from "@google/genai";
import { Transaction, FraudRule, AnalysisResult } from "../types";

const apiKey = process.env.API_KEY || "";
const ai = new GoogleGenAI({ apiKey });
const modelName = "gemini-2.5-flash";

export const generateSyntheticData = async (count: number, scenario: string): Promise<Transaction[]> => {
  const prompt = `Generate ${count} synthetic transaction JSON objects for testing a fraud detection system. 
  Scenario focus: ${scenario || "General mix of normal and potentially suspicious e-commerce transactions"}.
  
  Each object must have: id (uuid), amount (float), currency (USD/EUR), merchant, timestamp (ISO), ip_address, device_id, user_id, location, category.
  Ensure data looks realistic.`;

  const response = await ai.models.generateContent({
    model: modelName,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            amount: { type: Type.NUMBER },
            currency: { type: Type.STRING },
            merchant: { type: Type.STRING },
            timestamp: { type: Type.STRING },
            ip_address: { type: Type.STRING },
            device_id: { type: Type.STRING },
            user_id: { type: Type.STRING },
            location: { type: Type.STRING },
            category: { type: Type.STRING },
          }
        }
      }
    }
  });

  try {
    const text = response.text || "[]";
    return JSON.parse(text) as Transaction[];
  } catch (e) {
    console.error("Failed to parse synthetic data", e);
    return [];
  }
};

export const generateRuleCode = async (description: string): Promise<{ python: string; javascript: string; name: string }> => {
  const prompt = `You are a Senior Fraud Engineer. Convert the following natural language fraud detection rule into two code snippets: 
  1. A Python function 'detect_fraud(transaction)' returning a boolean.
  2. A JavaScript function 'detectFraud(transaction)' returning a boolean.
  
  Rule Description: "${description}"
  
  Also provide a short, punchy name for this rule (max 5 words).
  
  The transaction object has fields: amount, currency, merchant, timestamp, ip_address, device_id, user_id, location, category.`;

  const response = await ai.models.generateContent({
    model: modelName,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          python: { type: Type.STRING },
          javascript: { type: Type.STRING },
          name: { type: Type.STRING }
        }
      }
    }
  });

  try {
    return JSON.parse(response.text || "{}");
  } catch (e) {
    console.error("Failed to generate rule code", e);
    return { python: "", javascript: "", name: "Error Generating Rule" };
  }
};

export const analyzeTransactions = async (transactions: Transaction[], rules: FraudRule[]): Promise<AnalysisResult[]> => {
  // We will ask Gemini to simulate the execution of these rules to allow for fuzzy logic and reasoning
  // beyond just strict regex/code execution (hybrid approach).
  
  const rulesDescription = rules
    .filter(r => r.enabled)
    .map(r => `- Rule "${r.name}": ${r.logic}`)
    .join("\n");

  if (!rulesDescription) return [];

  const prompt = `Analyze the following transactions against the provided fraud detection rules.
  
  Active Rules:
  ${rulesDescription}
  
  Transactions (JSON):
  ${JSON.stringify(transactions)}
  
  Return a JSON array of analysis results. 
  For each transaction, determine 'isFraud' (boolean), 'riskScore' (0-100), 'triggeredRules' (list of rule names), and 'reasons' (list of strings explaining why).`;

  const response = await ai.models.generateContent({
    model: modelName,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            transactionId: { type: Type.STRING },
            isFraud: { type: Type.BOOLEAN },
            riskScore: { type: Type.NUMBER },
            triggeredRules: { type: Type.ARRAY, items: { type: Type.STRING } },
            reasons: { type: Type.ARRAY, items: { type: Type.STRING } }
          }
        }
      }
    }
  });

  try {
    return JSON.parse(response.text || "[]");
  } catch (e) {
    console.error("Failed to analyze transactions", e);
    return [];
  }
};
