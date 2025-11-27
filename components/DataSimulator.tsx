import React, { useState } from 'react';
import { Transaction, FraudRule, AnalysisResult } from '../types';
import { generateSyntheticData, analyzeTransactions } from '../services/geminiService';
import { Play, RotateCw, AlertTriangle, CheckCircle, Search, Cpu } from 'lucide-react';
import clsx from 'clsx';

interface DataSimulatorProps {
  transactions: Transaction[];
  setTransactions: React.Dispatch<React.SetStateAction<Transaction[]>>;
  rules: FraudRule[];
  results: AnalysisResult[];
  setResults: React.Dispatch<React.SetStateAction<AnalysisResult[]>>;
}

const DataSimulator: React.FC<DataSimulatorProps> = ({ transactions, setTransactions, rules, results, setResults }) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [scenario, setScenario] = useState("Mix of normal retail purchases and some high-value velocity fraud");

  const handleGenerateData = async () => {
    setIsGenerating(true);
    try {
      const data = await generateSyntheticData(10, scenario);
      setTransactions(data);
      setResults([]); // Clear previous results on new data
    } catch (e) {
      console.error(e);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAnalyze = async () => {
    if (transactions.length === 0 || rules.length === 0) return;
    setIsAnalyzing(true);
    try {
      const analysis = await analyzeTransactions(transactions, rules);
      setResults(analysis);
    } catch (e) {
      console.error(e);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getResultForTx = (id: string) => results.find(r => r.transactionId === id);

  return (
    <div className="space-y-6 h-full flex flex-col">
      {/* Controls */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl shrink-0">
        <div className="flex flex-col md:flex-row gap-4 items-end">
          <div className="flex-1 w-full">
            <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider">Simulation Scenario</label>
            <input 
              type="text" 
              value={scenario}
              onChange={(e) => setScenario(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-2.5 text-slate-200 text-sm focus:ring-2 focus:ring-primary-500 outline-none"
              placeholder="Describe the type of traffic to simulate..."
            />
          </div>
          <button 
            onClick={handleGenerateData}
            disabled={isGenerating}
            className="h-[42px] px-6 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg font-medium transition-colors flex items-center gap-2 whitespace-nowrap border border-slate-700"
          >
            {isGenerating ? <RotateCw className="animate-spin w-4 h-4" /> : <Cpu className="w-4 h-4" />}
            Generate Traffic
          </button>
          <button 
            onClick={handleAnalyze}
            disabled={isAnalyzing || transactions.length === 0}
            className="h-[42px] px-6 bg-primary-600 hover:bg-primary-500 text-white rounded-lg font-medium transition-colors flex items-center gap-2 whitespace-nowrap shadow-lg shadow-primary-900/20"
          >
             {isAnalyzing ? <RotateCw className="animate-spin w-4 h-4" /> : <Play className="w-4 h-4" />}
            Run Analysis
          </button>
        </div>
      </div>

      {/* Results Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl shadow-xl overflow-hidden flex-1 flex flex-col min-h-[400px]">
        <div className="p-4 border-b border-slate-800 bg-slate-900/50 flex items-center justify-between">
          <h3 className="font-semibold text-slate-200">Live Traffic Stream</h3>
          <span className="text-xs text-slate-500">{transactions.length} events buffered</span>
        </div>
        
        <div className="overflow-auto flex-1 relative">
          {transactions.length === 0 ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-600">
              <Search className="w-12 h-12 mb-4 opacity-50" />
              <p>No transaction data available.</p>
              <p className="text-sm">Generate synthetic traffic to begin testing.</p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-950 sticky top-0 z-10 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                <tr>
                  <th className="p-4 border-b border-slate-800">Status</th>
                  <th className="p-4 border-b border-slate-800">Transaction ID</th>
                  <th className="p-4 border-b border-slate-800">Amount</th>
                  <th className="p-4 border-b border-slate-800">Merchant</th>
                  <th className="p-4 border-b border-slate-800">Location</th>
                  <th className="p-4 border-b border-slate-800">Analysis</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {transactions.map((tx) => {
                  const result = getResultForTx(tx.id);
                  const isFraud = result?.isFraud;
                  const score = result?.riskScore || 0;
                  
                  return (
                    <tr key={tx.id} className={clsx("hover:bg-slate-800/50 transition-colors", isFraud ? "bg-red-950/10" : "")}>
                      <td className="p-4">
                        {result ? (
                          <div className={clsx("flex items-center gap-2 font-medium", isFraud ? "text-red-400" : "text-emerald-400")}>
                            {isFraud ? <AlertTriangle className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
                            {isFraud ? "RISK" : "SAFE"}
                          </div>
                        ) : (
                          <span className="text-slate-600 text-sm">Pending...</span>
                        )}
                      </td>
                      <td className="p-4 font-mono text-xs text-slate-400">{tx.id.slice(0, 8)}...</td>
                      <td className="p-4 text-slate-200 font-medium">{tx.currency} {tx.amount.toFixed(2)}</td>
                      <td className="p-4 text-slate-300 text-sm">{tx.merchant}</td>
                      <td className="p-4 text-slate-300 text-sm">{tx.location}</td>
                      <td className="p-4">
                        {result && (
                           <div className="flex flex-col gap-1">
                             <div className="flex items-center gap-2">
                               <div className="h-1.5 w-16 bg-slate-700 rounded-full overflow-hidden">
                                 <div 
                                   className={clsx("h-full rounded-full", score > 75 ? "bg-red-500" : score > 40 ? "bg-yellow-500" : "bg-emerald-500")} 
                                   style={{ width: `${score}%` }}
                                 />
                               </div>
                               <span className="text-xs text-slate-400">{score}/100</span>
                             </div>
                             {isFraud && result.reasons.length > 0 && (
                               <span className="text-[10px] text-red-300 leading-tight block max-w-[200px] truncate">
                                 {result.reasons[0]}
                               </span>
                             )}
                           </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default DataSimulator;
