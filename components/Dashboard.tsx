import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';
import { Activity, ShieldAlert, Zap, Lock } from 'lucide-react';
import { AnalysisResult, Transaction } from '../types';

interface DashboardProps {
  results: AnalysisResult[];
  transactions: Transaction[];
}

const Dashboard: React.FC<DashboardProps> = ({ results, transactions }) => {
  const totalTransactions = transactions.length;
  const fraudulentTransactions = results.filter(r => r.isFraud).length;
  const fraudRate = totalTransactions > 0 ? ((fraudulentTransactions / totalTransactions) * 100).toFixed(1) : "0.0";
  const avgRisk = results.length > 0 ? (results.reduce((acc, curr) => acc + curr.riskScore, 0) / results.length).toFixed(0) : "0";

  // Mock data for the chart if no real data is processed yet
  const chartData = results.length > 0 
    ? results.slice(0, 20).map((r, i) => ({ name: `Tx ${i}`, score: r.riskScore, isFraud: r.isFraud }))
    : Array.from({ length: 10 }, (_, i) => ({ name: `Tx ${i}`, score: Math.random() * 30, isFraud: false }));

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Transactions" value={totalTransactions.toString()} icon={<Activity className="text-blue-400" />} />
        <StatCard title="Detected Threats" value={fraudulentTransactions.toString()} icon={<ShieldAlert className="text-red-400" />} subtext={`${fraudRate}% of traffic`} />
        <StatCard title="Avg Risk Score" value={avgRisk} icon={<Zap className="text-yellow-400" />} />
        <StatCard title="Active Rules" value="4" icon={<Lock className="text-emerald-400" />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl">
          <h3 className="text-lg font-semibold text-slate-200 mb-4">Risk Velocity (Real-time)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" hide />
                <YAxis stroke="#64748b" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc' }} 
                  itemStyle={{ color: '#f8fafc' }}
                />
                <Area type="monotone" dataKey="score" stroke="#ef4444" fillOpacity={1} fill="url(#colorScore)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl">
          <h3 className="text-lg font-semibold text-slate-200 mb-4">Threat Distribution</h3>
          <div className="h-64">
             <ResponsiveContainer width="100%" height="100%">
              <BarChart data={[
                { name: 'Identity', val: 30 },
                { name: 'Payment', val: 50 },
                { name: 'Velocity', val: 20 },
              ]}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={true} vertical={false}/>
                <XAxis dataKey="name" stroke="#64748b" fontSize={12} />
                <Tooltip 
                   cursor={{fill: '#1e293b'}}
                   contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc' }}
                />
                <Bar dataKey="val" radius={[4, 4, 0, 0]}>
                  {
                     [
                      { name: 'Identity', val: 30 },
                      { name: 'Payment', val: 50 },
                      { name: 'Velocity', val: 20 },
                    ].map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={['#38bdf8', '#f472b6', '#a78bfa'][index % 3]} />
                    ))
                  }
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon, subtext }: { title: string, value: string, icon: React.ReactNode, subtext?: string }) => (
  <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl shadow-lg flex items-center justify-between hover:border-slate-700 transition-colors">
    <div>
      <p className="text-slate-400 text-sm font-medium">{title}</p>
      <h4 className="text-2xl font-bold text-slate-100 mt-1">{value}</h4>
      {subtext && <p className="text-xs text-slate-500 mt-1">{subtext}</p>}
    </div>
    <div className="p-3 bg-slate-800 rounded-lg bg-opacity-50">
      {icon}
    </div>
  </div>
);

export default Dashboard;
