
import React, { useState, useMemo } from 'react';
import { Grievance, GrievanceStatus, User } from '../types';
import { STATUS_COLORS, PRIORITY_COLORS } from '../constants';
import { summarizeGrievance } from '../services/geminiService';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, 
  Tooltip as RechartsTooltip, ResponsiveContainer,
  Cell, AreaChart, Area, PieChart, Pie, Legend
} from 'recharts';
import { Box, Paper, Typography, LinearProgress, Avatar, Stack, Chip } from '@mui/material';

interface OfficerDashboardProps {
  activeTab: string;
  user: User;
  grievances: Grievance[];
  onUpdateStatus: (id: string, status: GrievanceStatus, remarks?: string) => void;
}

type SortKey = 'ticketNumber' | 'district' | 'status' | 'priority';
type SortDirection = 'asc' | 'desc';

const OfficerDashboard: React.FC<OfficerDashboardProps> = ({ activeTab, user, grievances, onUpdateStatus }) => {
  const [selectedTicket, setSelectedTicket] = useState<Grievance | null>(null);
  const [showAudit, setShowAudit] = useState(false);
  const [aiSummary, setAiSummary] = useState<Record<string, string>>({});
  const [isSummarizing, setIsSummarizing] = useState<string | null>(null);
  const [resolutionRemarks, setResolutionRemarks] = useState('');
  const [sortConfig, setSortConfig] = useState<{ key: SortKey; direction: SortDirection }>({ key: 'ticketNumber', direction: 'asc' });

  const requestSort = (key: SortKey) => {
    let direction: SortDirection = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const handleSummarize = async (g: Grievance) => {
    if (aiSummary[g.id]) return;
    setIsSummarizing(g.id);
    const summary = await summarizeGrievance(g.description);
    setAiSummary(prev => ({ ...prev, [g.id]: summary || 'Summary unavailable' }));
    setIsSummarizing(null);
  };

  const stats = useMemo(() => {
    const total = grievances.length;
    const resolved = grievances.filter(g => g.status === GrievanceStatus.RESOLVED).length;
    const slaBreach = grievances.filter(g => new Date(g.slaDeadline) < new Date() && g.status !== GrievanceStatus.RESOLVED).length;
    return {
      total,
      active: grievances.filter(g => [GrievanceStatus.PENDING, GrievanceStatus.ASSIGNED, GrievanceStatus.IN_PROGRESS].includes(g.status)).length,
      slaBreach,
      resolved,
      complianceRate: total > 0 ? Math.round(((total - slaBreach) / total) * 100) : 100
    };
  }, [grievances]);

  const filteredGrievances = useMemo(() => {
    const list = (() => {
      switch (activeTab) {
        case 'pending': return grievances.filter(g => [GrievanceStatus.PENDING, GrievanceStatus.ASSIGNED, GrievanceStatus.IN_PROGRESS].includes(g.status));
        case 'resolved': return grievances.filter(g => [GrievanceStatus.RESOLVED, GrievanceStatus.CLOSED].includes(g.status));
        case 'escalated': return grievances.filter(g => g.status === GrievanceStatus.ESCALATED || g.priority === 'URGENT');
        default: return grievances;
      }
    })();
    const sortable = [...list];
    sortable.sort((a, b) => {
      let valA = a[sortConfig.key] || '';
      let valB = b[sortConfig.key] || '';
      if (valA < valB) return sortConfig.direction === 'asc' ? -1 : 1;
      if (valA > valB) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
    return sortable;
  }, [grievances, activeTab, sortConfig]);

  const renderAuditView = () => {
    const pieData = [
      { name: 'Within SLA', value: Math.max(0, stats.total - stats.slaBreach), color: '#10b981' },
      { name: 'Overdue', value: stats.slaBreach, color: '#ef4444' }
    ];
    return (
      <div className="animate-fade-in space-y-10 py-4">
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 bg-slate-950 p-12 rounded-[3.5rem] text-white shadow-2xl relative overflow-hidden">
          <div className="relative z-10">
            <h2 className="text-5xl font-black tracking-tighter leading-tight">Forensic Audit</h2>
            <p className="text-slate-400 font-medium mt-3 text-lg">Cross-referencing compliance metrics and operational lifecycles.</p>
          </div>
          <button onClick={() => setShowAudit(false)} className="relative z-10 px-8 py-4 bg-white text-slate-900 rounded-2xl text-[11px] font-black uppercase tracking-widest shadow-2xl hover:bg-slate-100 transition-all">
            Exit Workspace
          </button>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4">
            <Paper variant="outlined" sx={{ p: 8, borderRadius: 12, display: 'flex', flexDirection: 'column', alignItems: 'center', bgcolor: 'white' }}>
              <Typography variant="caption" sx={{ fontWeight: 900, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: '0.2em', mb: 8 }}>Health Index</Typography>
              <div className="w-56 h-56 rounded-full border-[14px] border-emerald-50 flex items-center justify-center">
                 <div className="text-center">
                    <Typography variant="h2" sx={{ fontWeight: 950, color: '#059669', letterSpacing: -2 }}>{stats.complianceRate}%</Typography>
                 </div>
              </div>
            </Paper>
          </div>
          <div className="lg:col-span-8">
            <Paper variant="outlined" sx={{ p: 8, borderRadius: 12, bgcolor: 'white', height: '100%' }}>
              <Typography variant="caption" sx={{ fontWeight: 900, color: 'text.secondary', mb: 6, display: 'block' }}>SLA Lifecycle Distribution</Typography>
              <Box sx={{ height: 300, width: '100%' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={70} outerRadius={95} paddingAngle={8} dataKey="value">
                      {pieData.map((e, i) => <Cell key={i} fill={e.color} />)}
                    </Pie>
                    <Legend />
                    <RechartsTooltip />
                  </PieChart>
                </ResponsiveContainer>
              </Box>
            </Paper>
          </div>
        </div>
      </div>
    );
  };

  if (showAudit) return renderAuditView();

  if (activeTab === 'dashboard') {
    return (
      <div className="animate-fade-in space-y-10 py-4">
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h2 className="text-5xl font-black text-slate-900 tracking-tighter leading-tight">Officer Hub</h2>
            <p className="text-slate-500 font-medium mt-3 text-lg leading-relaxed">Active Queue Manager for <span className="text-slate-900 font-bold">{user.department}</span>.</p>
          </div>
          <button onClick={() => setShowAudit(true)} className="px-8 py-4 bg-slate-950 text-white rounded-2xl text-[11px] font-black uppercase tracking-widest shadow-2xl hover:bg-slate-900 transition-all flex items-center gap-3">
            <i className="fa-solid fa-file-magnifying-glass text-blue-400"></i> Forensic Audit
          </button>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {[
            { label: 'Assigned', val: stats.total, color: 'text-slate-900', bg: 'bg-white', icon: 'fa-layer-group' },
            { label: 'Active Queue', val: stats.active, color: 'text-blue-600', bg: 'bg-blue-50/50', icon: 'fa-clock-rotate-left' },
            { label: 'Resolution Index', val: stats.complianceRate + '%', color: 'text-emerald-600', bg: 'bg-emerald-50/50', icon: 'fa-check-double' },
            { label: 'SLA Breach', val: stats.slaBreach, color: 'text-rose-600', bg: 'bg-rose-50/50', icon: 'fa-bolt' },
          ].map((s, i) => (
            <div key={i} className={`${s.bg} p-10 rounded-[2.5rem] border border-slate-100 shadow-sm relative overflow-hidden group`}>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 relative z-10">{s.label}</p>
              <p className={`text-4xl font-black ${s.color} relative z-10 tracking-tight`}>{s.val}</p>
              <i className={`fa-solid ${s.icon} absolute -bottom-6 -right-6 text-[8rem] opacity-[0.03]`}></i>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-10">
          <div className="xl:col-span-2 bg-white p-12 rounded-[3.5rem] border border-slate-100 shadow-sm relative overflow-hidden">
            <div className="flex items-center justify-between mb-10">
              <h3 className="text-2xl font-black text-slate-900 tracking-tight">Resolution Velocity</h3>
            </div>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={[{n:'Mon', s:12}, {n:'Tue', s:19}, {n:'Wed', s:15}, {n:'Thu', s:22}, {n:'Fri', s:30}]}>
                  <defs>
                    <linearGradient id="colorArea" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="n" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 900, fill: '#94a3b8'}} />
                  <YAxis hide />
                  <Area type="monotone" dataKey="s" stroke="#3b82f6" strokeWidth={5} fillOpacity={1} fill="url(#colorArea)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-slate-950 p-12 rounded-[3.5rem] text-white relative overflow-hidden flex flex-col shadow-2xl">
            <h3 className="text-2xl font-black mb-8 relative z-10 tracking-tight">Intelligence Feed</h3>
            <div className="space-y-6 flex-1 relative z-10 overflow-y-auto pr-2 custom-scrollbar">
              <div className="p-6 bg-white/5 rounded-2xl border border-white/10">
                <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-1">Queue Event</p>
                <p className="text-sm font-bold text-slate-200 leading-relaxed">Fresh grievance #8821 dispatched to your unit.</p>
              </div>
              <div className="p-6 bg-rose-500/10 rounded-2xl border border-rose-500/20">
                <p className="text-[10px] font-black text-rose-400 uppercase tracking-widest mb-1">SLA CRITICAL</p>
                <p className="text-sm font-bold text-slate-200 leading-relaxed">Ticket #1044 is 4h past SLA deadline.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in space-y-10 py-4">
      <header>
        <h2 className="text-5xl font-black text-slate-900 tracking-tighter uppercase">{activeTab} Queue</h2>
        <p className="text-slate-500 font-medium mt-3 text-lg leading-relaxed">Managing <span className="text-slate-900 font-bold">{filteredGrievances.length} cases</span> in active session.</p>
      </header>

      <div className="bg-white rounded-[3.5rem] border border-slate-200 shadow-2xl overflow-hidden relative">
        <table className="min-w-full divide-y divide-slate-100">
          <thead className="bg-slate-50/70">
            <tr>
              <th className="px-10 py-7 text-left text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">Ticket</th>
              <th className="px-10 py-7 text-left text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">Intel Brief</th>
              <th className="px-10 py-7 text-left text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">State</th>
              <th className="px-10 py-7 text-right text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {filteredGrievances.map((g) => (
              <tr key={g.id} className="group hover:bg-slate-50/80 transition-all cursor-pointer" onClick={() => setSelectedTicket(g)}>
                <td className="px-10 py-10">
                  <p className="text-lg font-black text-slate-900 font-mono tracking-tight">{g.ticketNumber}</p>
                  <span className={`text-[9px] px-2.5 py-1 rounded-md font-black uppercase tracking-widest mt-3 inline-block ${PRIORITY_COLORS[g.priority]}`}>{g.priority}</span>
                </td>
                <td className="px-10 py-10 max-w-lg">
                  <h4 className="text-lg font-black text-slate-900 leading-snug mb-3 group-hover:text-blue-600 transition-colors">{g.title}</h4>
                  {aiSummary[g.id] ? (
                    <div className="p-4 bg-blue-50 rounded-2xl text-[11px] font-bold text-blue-800 italic flex gap-3">
                      <i className="fa-solid fa-sparkles text-blue-500 mt-0.5"></i>
                      <span>{aiSummary[g.id]}</span>
                    </div>
                  ) : (
                    <button onClick={(e) => { e.stopPropagation(); handleSummarize(g); }} className="flex items-center gap-2 text-[10px] font-black text-blue-600 uppercase tracking-widest hover:bg-blue-50 px-3 py-1.5 rounded-lg transition-all">
                      {isSummarizing === g.id ? <i className="fa-solid fa-circle-notch animate-spin"></i> : <><i className="fa-solid fa-wand-magic-sparkles"></i> AI Summary</>}
                    </button>
                  )}
                </td>
                <td className="px-10 py-10">
                  <span className={`text-[10px] px-5 py-2 rounded-xl font-black uppercase tracking-wider ${STATUS_COLORS[g.status]}`}>{g.status.replace('_', ' ')}</span>
                </td>
                <td className="px-10 py-10 text-right">
                  <button onClick={() => onUpdateStatus(g.id, GrievanceStatus.RESOLVED)} className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center hover:bg-emerald-600 hover:text-white transition-all">
                    <i className="fa-solid fa-check-double text-lg"></i>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selectedTicket && (
        <div className="fixed inset-0 z-[100] flex items-center justify-end bg-slate-950/80 backdrop-blur-md p-6">
          <div className="w-full max-w-4xl h-full bg-white shadow-2xl animate-slide-in-right flex flex-col rounded-[4rem] overflow-hidden">
            <div className="p-12 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
              <div>
                <p className="text-[10px] font-black text-blue-600 uppercase tracking-[0.3em] mb-2">{selectedTicket.ticketNumber}</p>
                <h3 className="text-4xl font-black text-slate-900 tracking-tighter">Case Verification</h3>
              </div>
              <button onClick={() => setSelectedTicket(null)} className="w-14 h-14 bg-white border border-slate-200 rounded-[1.5rem] flex items-center justify-center text-slate-400 hover:text-red-500 transition-all"><i className="fa-solid fa-xmark text-xl"></i></button>
            </div>
            <div className="flex-1 overflow-y-auto p-16 space-y-16">
              <section className="p-12 bg-slate-50 rounded-[3rem] border border-slate-100">
                  <h4 className="text-3xl font-black text-slate-900 mb-8 tracking-tight">{selectedTicket.title}</h4>
                  <p className="text-lg text-slate-600 leading-relaxed font-bold italic border-l-8 border-slate-200 pl-8 py-4">"{selectedTicket.description}"</p>
              </section>
              <section className="space-y-8">
                 <p className="text-sm font-black text-slate-400 uppercase tracking-[0.2em]">Technical Resolution Log</p>
                 <textarea 
                    value={resolutionRemarks}
                    onChange={(e) => setResolutionRemarks(e.target.value)}
                    rows={8} 
                    placeholder="Enter resolution notes..." 
                    className="w-full p-12 bg-slate-50 border-2 border-slate-100 rounded-[3rem] focus:bg-white focus:border-blue-500 outline-none text-slate-800 font-bold"
                 />
              </section>
            </div>
            <div className="p-12 bg-slate-50 border-t border-slate-200 flex gap-6">
              <button onClick={() => { onUpdateStatus(selectedTicket.id, GrievanceStatus.RESOLVED, resolutionRemarks); setSelectedTicket(null); setResolutionRemarks(''); }} className="flex-1 py-7 bg-emerald-600 text-white rounded-[2.5rem] font-black uppercase tracking-[0.2em] shadow-2xl transition-all">
                Finalize Resolution
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OfficerDashboard;
