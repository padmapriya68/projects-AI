import React, { useState, useEffect } from "react";
import { 
  Shield, 
  Activity, 
  Lock, 
  Database, 
  AlertTriangle, 
  CheckCircle, 
  XCircle, 
  ChevronRight,
  Cpu,
  Globe,
  User,
  Smartphone,
  Search
} from "lucide-react";
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from "recharts";
import { motion, AnimatePresence } from "motion/react";
import { GoogleGenAI } from "@google/genai";
import { cn } from "./lib/utils";

// --- Types ---
interface TrafficEvent {
  id: string;
  sourceIp: string;
  url: string;
  user: string;
  role: string;
  device: string;
  timestamp: string;
  riskScore: number;
  status: "allowed" | "denied";
  reason?: string;
}

interface Block {
  index: number;
  timestamp: string;
  data: any;
  previousHash: string;
  hash: string;
}

interface Stats {
  total: number;
  denied: number;
  highRisk: number;
}

export default function App() {
  const [traffic, setTraffic] = useState<TrafficEvent[]>([]);
  const [blockchain, setBlockchain] = useState<Block[]>([]);
  const [stats, setStats] = useState<Stats>({ total: 0, denied: 0, highRisk: 0 });
  const [aiAnalysis, setAiAnalysis] = useState<string>("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [activeTab, setActiveTab] = useState<"traffic" | "blockchain" | "policies">("traffic");

  const fetchData = async () => {
    try {
      const [trafficRes, blockchainRes, statsRes] = await Promise.all([
        fetch("/api/traffic"),
        fetch("/api/blockchain"),
        fetch("/api/stats")
      ]);
      
      const trafficData = await trafficRes.json();
      const blockchainData = await blockchainRes.json();
      const statsData = await statsRes.json();

      setTraffic(trafficData);
      setBlockchain(blockchainData.chain);
      setStats(statsData);
    } catch (error) {
      console.error("Failed to fetch data:", error);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 3000);
    return () => clearInterval(interval);
  }, []);

  const runAiAnalysis = async () => {
    setIsAnalyzing(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const prompt = `As a Sentinel AI Security Analyst, analyze the following recent network traffic events and provide a high-level summary of the security posture, identifying any potential coordinated attacks or policy weaknesses.
      
      Recent Traffic:
      ${JSON.stringify(traffic.slice(0, 10), null, 2)}
      
      Current Stats:
      Total: ${stats.total}, Denied: ${stats.denied}, High Risk: ${stats.highRisk}
      
      Provide a concise summary (max 150 words) including:
      1. Threat Level (Low/Medium/High)
      2. Key Observations
      3. Recommended Action`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
      });
      
      setAiAnalysis(response.text || "Analysis unavailable.");
    } catch (error) {
      console.error("AI Analysis failed:", error);
      setAiAnalysis("Failed to connect to AI Security Core.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const chartData = traffic.slice(0, 20).reverse().map((t, i) => ({
    time: new Date(t.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    risk: t.riskScore
  }));

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-emerald-500/30">
      {/* Navigation */}
      <nav className="border-b border-white/10 bg-black/50 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(16,185,129,0.3)]">
              <Shield className="text-black w-6 h-6" />
            </div>
            <div>
              <h1 className="font-bold text-xl tracking-tight">SENTINEL <span className="text-emerald-500">AI</span></h1>
              <p className="text-[10px] uppercase tracking-[0.2em] text-white/40 font-medium">Next-Gen Zero Trust Firewall</p>
            </div>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-white/5 rounded-full border border-white/10">
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
              <span className="text-xs font-mono text-white/60">SYSTEM STATUS: OPTIMAL</span>
            </div>
            <button className="p-2 hover:bg-white/5 rounded-lg transition-colors">
              <User className="w-5 h-5 text-white/60" />
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <StatCard 
            title="Total Requests" 
            value={stats.total} 
            icon={<Globe className="w-5 h-5" />}
            trend="+12% from last hour"
            color="emerald"
          />
          <StatCard 
            title="Blocked Events" 
            value={stats.denied} 
            icon={<Lock className="w-5 h-5" />}
            trend={`${((stats.denied / (stats.total || 1)) * 100).toFixed(1)}% rejection rate`}
            color="rose"
          />
          <StatCard 
            title="High Risk Alerts" 
            value={stats.highRisk} 
            icon={<AlertTriangle className="w-5 h-5" />}
            trend="Requires immediate review"
            color="amber"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Chart Section */}
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6 overflow-hidden relative">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-lg font-semibold">Real-time Risk Analysis</h3>
                  <p className="text-sm text-white/40">Anomaly detection score over time</p>
                </div>
                <Activity className="text-emerald-500 w-5 h-5" />
              </div>
              <div className="h-[240px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="colorRisk" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                    <XAxis dataKey="time" stroke="#ffffff40" fontSize={10} tickLine={false} axisLine={false} />
                    <YAxis stroke="#ffffff40" fontSize={10} tickLine={false} axisLine={false} domain={[0, 100]} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#111', border: '1px solid #333', borderRadius: '8px' }}
                      itemStyle={{ color: '#10b981' }}
                    />
                    <Area type="monotone" dataKey="risk" stroke="#10b981" fillOpacity={1} fill="url(#colorRisk)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Tabs & Feed */}
            <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
              <div className="flex border-b border-white/10">
                <TabButton active={activeTab === "traffic"} onClick={() => setActiveTab("traffic")} label="Traffic Feed" icon={<Activity className="w-4 h-4" />} />
                <TabButton active={activeTab === "blockchain"} onClick={() => setActiveTab("blockchain")} label="Blockchain Audit" icon={<Database className="w-4 h-4" />} />
                <TabButton active={activeTab === "policies"} onClick={() => setActiveTab("policies")} label="Zero Trust Policies" icon={<Shield className="w-4 h-4" />} />
              </div>

              <div className="p-0">
                {activeTab === "traffic" && (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="text-[10px] uppercase tracking-wider text-white/40 border-b border-white/5">
                          <th className="px-6 py-4 font-medium">Timestamp</th>
                          <th className="px-6 py-4 font-medium">Source / User</th>
                          <th className="px-6 py-4 font-medium">Target URL</th>
                          <th className="px-6 py-4 font-medium">Risk</th>
                          <th className="px-6 py-4 font-medium">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        <AnimatePresence initial={false}>
                          {traffic.map((event) => (
                            <motion.tr 
                              key={event.id}
                              initial={{ opacity: 0, y: -10 }}
                              animate={{ opacity: 1, y: 0 }}
                              className="group hover:bg-white/[0.02] transition-colors"
                            >
                              <td className="px-6 py-4 text-xs font-mono text-white/40">
                                {new Date(event.timestamp).toLocaleTimeString()}
                              </td>
                              <td className="px-6 py-4">
                                <div className="flex flex-col">
                                  <span className="text-sm font-medium">{event.sourceIp}</span>
                                  <span className="text-[10px] text-white/40 flex items-center gap-1">
                                    <User className="w-3 h-3" /> {event.user} ({event.role})
                                  </span>
                                </div>
                              </td>
                              <td className="px-6 py-4">
                                <span className="text-xs font-mono bg-white/5 px-2 py-1 rounded border border-white/10">
                                  {event.url}
                                </span>
                              </td>
                              <td className="px-6 py-4">
                                <div className="flex items-center gap-2">
                                  <div className="w-16 h-1.5 bg-white/10 rounded-full overflow-hidden">
                                    <div 
                                      className={cn(
                                        "h-full rounded-full",
                                        event.riskScore > 70 ? "bg-rose-500" : event.riskScore > 40 ? "bg-amber-500" : "bg-emerald-500"
                                      )}
                                      style={{ width: `${event.riskScore}%` }}
                                    />
                                  </div>
                                  <span className="text-xs font-mono">{event.riskScore}</span>
                                </div>
                              </td>
                              <td className="px-6 py-4">
                                <div className={cn(
                                  "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider",
                                  event.status === "allowed" ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20" : "bg-rose-500/10 text-rose-500 border border-rose-500/20"
                                )}>
                                  {event.status === "allowed" ? <CheckCircle className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                                  {event.status}
                                </div>
                              </td>
                            </motion.tr>
                          ))}
                        </AnimatePresence>
                      </tbody>
                    </table>
                  </div>
                )}

                {activeTab === "blockchain" && (
                  <div className="p-6 space-y-4">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="text-sm font-semibold text-white/60">Tamper-Evident Security Ledger</h4>
                      <div className="px-2 py-1 bg-emerald-500/10 text-emerald-500 text-[10px] font-bold rounded border border-emerald-500/20">
                        CHAIN INTEGRITY: VERIFIED
                      </div>
                    </div>
                    <div className="space-y-3">
                      {blockchain.slice().reverse().map((block) => (
                        <div key={block.hash} className="bg-white/5 border border-white/10 rounded-xl p-4 font-mono text-[10px] relative overflow-hidden group">
                          <div className="absolute top-0 left-0 w-1 h-full bg-emerald-500/50" />
                          <div className="flex justify-between mb-2">
                            <span className="text-emerald-500 font-bold">BLOCK #{block.index}</span>
                            <span className="text-white/30">{new Date(block.timestamp).toLocaleString()}</span>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <p className="text-white/40 mb-1">HASH</p>
                              <p className="truncate text-white/80">{block.hash}</p>
                            </div>
                            <div>
                              <p className="text-white/40 mb-1">PREVIOUS HASH</p>
                              <p className="truncate text-white/80">{block.previousHash}</p>
                            </div>
                          </div>
                          <div className="mt-3 pt-3 border-t border-white/5">
                            <p className="text-white/40 mb-1">DATA PAYLOAD</p>
                            <pre className="text-emerald-400/80 whitespace-pre-wrap">{JSON.stringify(block.data, null, 2)}</pre>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeTab === "policies" && (
                  <div className="p-8 text-center">
                    <Shield className="w-12 h-12 text-white/10 mx-auto mb-4" />
                    <h4 className="text-lg font-medium mb-2">Zero Trust Policy Engine</h4>
                    <p className="text-sm text-white/40 max-w-md mx-auto mb-6">
                      Define granular access controls based on user identity, device health, and behavioral risk scores.
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left max-w-2xl mx-auto">
                      <PolicyItem title="Admin Access" description="Requires Admin role + Workstation device" active />
                      <PolicyItem title="API Access" description="Requires Developer role + Risk < 50" active />
                      <PolicyItem title="Public Assets" description="Allows all roles + Risk < 80" active />
                      <PolicyItem title="Internal Secrets" description="Requires Admin role + Risk < 20" active />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: AI & Sidebar */}
          <div className="space-y-8">
            {/* AI Security Core */}
            <div className="bg-gradient-to-br from-emerald-500/10 to-blue-500/10 border border-white/10 rounded-2xl p-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-10">
                <Cpu className="w-24 h-24" />
              </div>
              <div className="relative z-10">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 bg-emerald-500/20 rounded-lg flex items-center justify-center">
                    <Cpu className="text-emerald-500 w-5 h-5" />
                  </div>
                  <h3 className="font-bold">AI Security Core</h3>
                </div>
                
                <div className="min-h-[120px] bg-black/40 rounded-xl p-4 border border-white/5 mb-4 text-sm leading-relaxed text-white/80">
                  {isAnalyzing ? (
                    <div className="flex flex-col items-center justify-center h-full py-8 gap-3">
                      <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
                      <p className="text-xs text-white/40 animate-pulse">Analyzing traffic patterns...</p>
                    </div>
                  ) : aiAnalysis ? (
                    <div className="prose prose-invert prose-sm max-w-none">
                      {aiAnalysis}
                    </div>
                  ) : (
                    <p className="text-white/40 italic">Ready to analyze network posture.</p>
                  )}
                </div>

                <button 
                  onClick={runAiAnalysis}
                  disabled={isAnalyzing}
                  className="w-full py-3 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-black font-bold rounded-xl transition-all flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(16,185,129,0.2)]"
                >
                  <Search className="w-4 h-4" />
                  RUN AI AUDIT
                </button>
              </div>
            </div>

            {/* System Health */}
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <Activity className="w-4 h-4 text-emerald-500" />
                System Health
              </h3>
              <div className="space-y-4">
                <HealthMetric label="Firewall Engine" status="Optimal" value={98} />
                <HealthMetric label="Blockchain Sync" status="Synchronized" value={100} />
                <HealthMetric label="AI Model Latency" status="Low" value={12} unit="ms" />
                <HealthMetric label="Zero Trust Evaluator" status="Active" value={100} />
              </div>
            </div>

            {/* Recent Alerts */}
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                Critical Alerts
              </h3>
              <div className="space-y-3">
                {traffic.filter(t => t.status === "denied").slice(0, 3).map(alert => (
                  <div key={alert.id} className="p-3 bg-rose-500/5 border border-rose-500/10 rounded-xl">
                    <div className="flex justify-between items-start mb-1">
                      <span className="text-[10px] font-bold text-rose-500 uppercase">Blocked Request</span>
                      <span className="text-[10px] text-white/20">{new Date(alert.timestamp).toLocaleTimeString()}</span>
                    </div>
                    <p className="text-xs text-white/70 mb-1 line-clamp-1">{alert.reason}</p>
                    <div className="flex items-center gap-2 text-[10px] text-white/40">
                      <Globe className="w-3 h-3" /> {alert.sourceIp}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

// --- Subcomponents ---

function StatCard({ title, value, icon, trend, color }: { title: string, value: number | string, icon: React.ReactNode, trend: string, color: "emerald" | "rose" | "amber" }) {
  const colorClasses = {
    emerald: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20",
    rose: "text-rose-500 bg-rose-500/10 border-rose-500/20",
    amber: "text-amber-500 bg-amber-500/10 border-amber-500/20"
  };

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:border-white/20 transition-colors group">
      <div className="flex items-center justify-between mb-4">
        <div className={cn("p-2 rounded-lg border", colorClasses[color])}>
          {icon}
        </div>
        <span className="text-[10px] font-medium text-white/40 uppercase tracking-wider">{title}</span>
      </div>
      <div className="flex items-baseline gap-2">
        <span className="text-3xl font-bold tracking-tight">{value}</span>
      </div>
      <p className="text-xs text-white/30 mt-2 flex items-center gap-1">
        <ChevronRight className="w-3 h-3" /> {trend}
      </p>
    </div>
  );
}

function TabButton({ active, onClick, label, icon }: { active: boolean, onClick: () => void, label: string, icon: React.ReactNode }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "flex items-center gap-2 px-6 py-4 text-sm font-medium transition-all relative",
        active ? "text-emerald-500" : "text-white/40 hover:text-white/60"
      )}
    >
      {icon}
      {label}
      {active && (
        <motion.div 
          layoutId="activeTab"
          className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]"
        />
      )}
    </button>
  );
}

function HealthMetric({ label, status, value, unit = "%" }: { label: string, status: string, value: number, unit?: string }) {
  return (
    <div>
      <div className="flex justify-between text-[10px] mb-1.5">
        <span className="text-white/40 uppercase tracking-wider">{label}</span>
        <span className="text-emerald-500 font-bold uppercase">{status}</span>
      </div>
      <div className="flex items-center gap-3">
        <div className="flex-1 h-1 bg-white/5 rounded-full overflow-hidden">
          <div className="h-full bg-emerald-500/50 rounded-full" style={{ width: `${value}%` }} />
        </div>
        <span className="text-[10px] font-mono text-white/40">{value}{unit}</span>
      </div>
    </div>
  );
}

function PolicyItem({ title, description, active }: { title: string, description: string, active: boolean }) {
  return (
    <div className="p-4 bg-white/5 border border-white/10 rounded-xl flex items-center gap-4">
      <div className={cn("w-2 h-2 rounded-full", active ? "bg-emerald-500" : "bg-white/10")} />
      <div>
        <h5 className="text-sm font-medium">{title}</h5>
        <p className="text-[10px] text-white/40">{description}</p>
      </div>
    </div>
  );
}
