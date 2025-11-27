import React, { useState } from 'react';
import { FraudRule } from '../types';
import { generateRuleCode } from '../services/geminiService';
import { Plus, Trash2, Code, Terminal, Loader2, Sparkles } from 'lucide-react';

interface RuleBuilderProps {
  rules: FraudRule[];
  setRules: React.Dispatch<React.SetStateAction<FraudRule[]>>;
}

const RuleBuilder: React.FC<RuleBuilderProps> = ({ rules, setRules }) => {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeTab, setActiveTab] = useState<'visual' | 'code'>('visual');

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);
    try {
      const result = await generateRuleCode(prompt);
      const newRule: FraudRule = {
        id: crypto.randomUUID(),
        name: result.name || 'New Rule',
        description: prompt,
        logic: prompt,
        codeSnippet: result.python, // Storing python for display primarily
        severity: 'medium',
        enabled: true,
      };
      setRules(prev => [...prev, newRule]);
      setPrompt('');
    } catch (err) {
      console.error(err);
    } finally {
      setIsGenerating(false);
    }
  };

  const deleteRule = (id: string) => {
    setRules(prev => prev.filter(r => r.id !== id));
  };

  const toggleRule = (id: string) => {
    setRules(prev => prev.map(r => r.id === id ? { ...r, enabled: !r.enabled } : r));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
      {/* Editor Column */}
      <div className="lg:col-span-1 space-y-6">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-purple-400" />
            AI Logic Generator
          </h2>
          <p className="text-slate-400 text-sm mb-4">
            Describe a fraud pattern in natural language. The AI will generate the microservice logic for you.
          </p>
          <textarea
            className="w-full bg-slate-950 border border-slate-700 rounded-lg p-4 text-slate-200 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none resize-none h-40 font-mono text-sm"
            placeholder="e.g., Flag transactions over $5,000 from a new IP address if the user account is less than 24 hours old."
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
          />
          <button
            onClick={handleGenerate}
            disabled={isGenerating || !prompt}
            className={`mt-4 w-full flex items-center justify-center gap-2 bg-gradient-to-r from-primary-600 to-blue-700 hover:from-primary-500 hover:to-blue-600 text-white font-semibold py-3 px-4 rounded-lg transition-all ${isGenerating ? 'opacity-70 cursor-not-allowed' : ''}`}
          >
            {isGenerating ? <Loader2 className="animate-spin w-5 h-5" /> : <Plus className="w-5 h-5" />}
            {isGenerating ? 'Analyzing Pattern...' : 'Generate Rule'}
          </button>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl">
          <h3 className="text-lg font-semibold text-slate-200 mb-4">Tips</h3>
          <ul className="space-y-2 text-sm text-slate-400 list-disc pl-4">
            <li>Mention specific velocity limits (e.g., "more than 3 times in 1 hour").</li>
            <li>Combine geographical data with device ID.</li>
            <li>Look for amount anomalies relative to average.</li>
          </ul>
        </div>
      </div>

      {/* Rules List Column */}
      <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl overflow-hidden flex flex-col min-h-[500px]">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-white">Active Ruleset</h2>
          <div className="flex gap-2 bg-slate-950 p-1 rounded-lg">
            <button 
              onClick={() => setActiveTab('visual')}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all ${activeTab === 'visual' ? 'bg-slate-800 text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}
            >
              Visual
            </button>
            <button 
              onClick={() => setActiveTab('code')}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all ${activeTab === 'code' ? 'bg-slate-800 text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}
            >
              Code View
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto space-y-4 pr-2">
          {rules.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-500 border-2 border-dashed border-slate-800 rounded-xl p-8">
              <Terminal className="w-12 h-12 mb-4 opacity-50" />
              <p>No rules defined yet.</p>
              <p className="text-sm">Use the AI generator to build your first microservice logic.</p>
            </div>
          ) : (
            rules.map((rule) => (
              <div key={rule.id} className="group bg-slate-950 border border-slate-800 rounded-lg p-4 transition-all hover:border-slate-700">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" checked={rule.enabled} onChange={() => toggleRule(rule.id)} className="sr-only peer" />
                        <div className="w-9 h-5 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-500"></div>
                      </label>
                      <h3 className="font-semibold text-slate-200">{rule.name}</h3>
                      <span className={`text-xs px-2 py-0.5 rounded-full border ${
                        rule.severity === 'critical' ? 'bg-red-950 border-red-800 text-red-400' :
                        rule.severity === 'high' ? 'bg-orange-950 border-orange-800 text-orange-400' :
                        'bg-blue-950 border-blue-800 text-blue-400'
                      }`}>
                        {rule.severity.toUpperCase()}
                      </span>
                    </div>
                    {activeTab === 'visual' ? (
                      <p className="text-slate-400 text-sm ml-12">{rule.logic}</p>
                    ) : (
                      <div className="ml-12 mt-2 relative">
                        <div className="absolute top-0 left-0 bg-slate-800 text-slate-400 text-[10px] px-2 py-0.5 rounded-br">Python</div>
                        <pre className="bg-slate-900 p-4 rounded-lg text-xs font-mono text-blue-300 overflow-x-auto border border-slate-800">
                          {rule.codeSnippet}
                        </pre>
                      </div>
                    )}
                  </div>
                  <button 
                    onClick={() => deleteRule(rule.id)}
                    className="p-2 text-slate-600 hover:text-red-400 hover:bg-red-950/30 rounded-lg transition-colors ml-4"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default RuleBuilder;
