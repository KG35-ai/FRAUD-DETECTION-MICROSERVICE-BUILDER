import React, { useState } from 'react';
import { ViewState, Transaction, FraudRule, AnalysisResult } from './types';
import Dashboard from './components/Dashboard';
import RuleBuilder from './components/RuleBuilder';
import DataSimulator from './components/DataSimulator';
import { Shield, LayoutDashboard, Database, FileCode, Download, Info } from 'lucide-react';
import clsx from 'clsx';

const App = () => {
  const [currentView, setCurrentView] = useState<ViewState>('dashboard');
  const [rules, setRules] = useState<FraudRule[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [results, setResults] = useState<AnalysisResult[]>([]);

  const NavItem = ({ view, icon, label }: { view: ViewState; icon: React.ReactNode; label: string }) => (
    <button
      onClick={() => setCurrentView(view)}
      className={clsx(
        "flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all w-full",
        currentView === view 
          ? "bg-primary-600/10 text-primary-400 border border-primary-600/20" 
          : "text-slate-400 hover:text-slate-100 hover:bg-slate-800"
      )}
    >
      {icon}
      {label}
    </button>
  );

  const handleExport = () => {
    // Generate a simple text file download
    const activeRules = rules.filter(r => r.enabled);
    const exportContent = `
# Sentinel AI Fraud Detection Microservice
# Generated on ${new Date().toISOString()}
# ----------------------------------------

import json

class FraudDetector:
    def __init__(self):
        self.rules = []
        self._init_rules()

    def _init_rules(self):
${activeRules.map((r, i) => `        # Rule: ${r.name}\n        # Logic: ${r.logic}\n        self.rules.append(self._rule_${i})`).join('\n\n')}

${activeRules.map((r, i) => `    def _rule_${i}(self, transaction):\n${r.codeSnippet.split('\n').map(l => '        ' + l).join('\n')}`).join('\n\n')}

    def analyze(self, transaction):
        risk_score = 0
        triggered = []
        
        for rule_func in self.rules:
            if rule_func(transaction):
                triggered.append(rule_func.__name__)
                risk_score += 25 # Simplified scoring
                
        return {
            "is_fraud": risk_score >= 50,
            "risk_score": min(risk_score, 100),
            "triggered_rules": triggered
        }

# Example Usage
# detector = FraudDetector()
# result = detector.analyze(transaction_data)
`;
    
    const blob = new Blob([exportContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'fraud_microservice.py';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex h-screen bg-slate-950 text-slate-200 font-sans selection:bg-primary-500/30">
      {/* Sidebar */}
      <div className="w-64 border-r border-slate-800 bg-slate-950 flex flex-col shrink-0">
        <div className="p-6 flex items-center gap-3 border-b border-slate-800/50">
          <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-primary-500/20">
            <Shield className="text-white w-5 h-5" />
          </div>
          <span className="font-bold text-lg tracking-tight text-white">Sentinel AI</span>
        </div>
        
        <div className="flex-1 p-4 space-y-2">
          <div className="text-xs font-semibold text-slate-500 px-4 py-2 uppercase tracking-wider">Platform</div>
          <NavItem view="dashboard" icon={<LayoutDashboard className="w-5 h-5" />} label="Overview" />
          <NavItem view="builder" icon={<FileCode className="w-5 h-5" />} label="Rule Builder" />
          <NavItem view="simulator" icon={<Database className="w-5 h-5" />} label="Simulation" />
          
          <div className="mt-8 text-xs font-semibold text-slate-500 px-4 py-2 uppercase tracking-wider">Deployment</div>
          <button
            onClick={handleExport}
            className="flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all w-full text-slate-400 hover:text-slate-100 hover:bg-slate-800"
          >
            <Download className="w-5 h-5" />
            Export Service
          </button>
        </div>

        <div className="p-4 border-t border-slate-800">
           <div className="bg-slate-900 rounded-lg p-3 flex items-start gap-3">
              <Info className="w-5 h-5 text-primary-400 shrink-0 mt-0.5" />
              <p className="text-xs text-slate-400 leading-relaxed">
                Powered by Gemini 2.5 Flash. Rules are interpreted using hybrid AI-logic execution.
              </p>
           </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        <header className="h-16 border-b border-slate-800 bg-slate-950 flex items-center justify-between px-8 shrink-0">
          <h1 className="text-xl font-semibold text-white">
            {currentView === 'dashboard' && 'Risk Overview'}
            {currentView === 'builder' && 'Microservice Logic Builder'}
            {currentView === 'simulator' && 'Traffic Simulator'}
          </h1>
          <div className="flex items-center gap-4">
             <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-full">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                <span className="text-xs font-medium text-slate-400">System Operational</span>
             </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-8 bg-slate-950/50">
          <div className="max-w-7xl mx-auto h-full">
            {currentView === 'dashboard' && <Dashboard results={results} transactions={transactions} />}
            {currentView === 'builder' && <RuleBuilder rules={rules} setRules={setRules} />}
            {currentView === 'simulator' && (
              <DataSimulator 
                transactions={transactions} 
                setTransactions={setTransactions} 
                rules={rules} 
                results={results}
                setResults={setResults}
              />
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
