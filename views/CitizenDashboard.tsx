
import React, { useState, useMemo, useEffect } from 'react';
import { Grievance, GrievanceStatus, GrievanceChannel } from '../types';
import { DISTRICTS, STATUS_COLORS, PRIORITY_COLORS } from '../constants';
import { autoCategorizeGrievance } from '../services/geminiService';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, 
  Tooltip as RechartsTooltip, ResponsiveContainer, Cell, Legend
} from 'recharts';

interface Scheme {
  id: string;
  title: string;
  department: string;
  category: string;
  benefit: string;
  description: string;
  eligibility: string[];
  documents: string[];
}

const SCHEMES: Scheme[] = [
  {
    id: 's1',
    title: 'Mukhyamantri Amrutam (MA) Yojana',
    department: 'Health and Family Welfare',
    category: 'Health',
    benefit: 'Cashless medical treatment up to ₹5 Lakh',
    description: 'Provides tertiary care treatment for serious illnesses to BPL and low-income families in Gujarat.',
    eligibility: ['Resident of Gujarat', 'Annual income below ₹4 Lakh', 'BPL card holders'],
    documents: ['Income Certificate', 'Aadhar Card', 'Ration Card', 'Photographs']
  },
  {
    id: 's2',
    title: 'Vahli Dikri Yojana',
    department: 'Women and Child Development',
    category: 'Social Welfare',
    benefit: 'Financial assistance up to ₹1.10 Lakh',
    description: 'A scheme to improve the sex ratio and encourage girl child education by providing financial aid at various life stages.',
    eligibility: ['First two daughters of a family', 'Combined family income below ₹2 Lakh', 'Gujarat Domicile'],
    documents: ['Birth Certificate', 'Income Proof', 'Aadhar Card of Parents']
  }
];

interface CitizenDashboardProps {
  activeTab: string;
  grievances: Grievance[];
  onAddGrievance: (g: Grievance) => void;
}

const CitizenDashboard: React.FC<CitizenDashboardProps> = ({ activeTab, grievances, onAddGrievance }) => {
  const [formData, setFormData] = useState({
    title: '', description: '', department: '', category: '', district: '', taluka: '', priority: 'MEDIUM' as any,
    citizenName: '', contactNumber: '', channel: 'CALL' as GrievanceChannel
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAutoSuggesting, setIsAutoSuggesting] = useState(false);
  const [selectedGrievance, setSelectedGrievance] = useState<Grievance | null>(null);

  const channelLabels: Record<string, string> = {
    CALL: 'Call Center',
    WEB: 'Web Portal',
    WHATSAPP: 'WhatsApp',
    CM_HELPLINE: 'CM Helpline'
  };

  const channelColors: Record<string, string> = {
    CALL: '#3b82f6',
    WEB: '#8b5cf6',
    WHATSAPP: '#10b981',
    CM_HELPLINE: '#f97316'
  };

  const channelTotals = useMemo(() => {
    const channels: GrievanceChannel[] = ['CALL', 'WEB', 'WHATSAPP', 'CM_HELPLINE'];
    return channels.map(c => ({
      name: channelLabels[c],
      value: grievances.filter(g => g.channel === c).length,
      color: channelColors[c]
    })).sort((a, b) => b.value - a.value);
  }, [grievances]);

  const momData = useMemo(() => {
    const months = ['Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan'];
    return months.map((m, i) => ({
      month: m,
      'Call Center': Math.floor(40 + Math.random() * 20 + (i * 5)),
      'Web Portal': Math.floor(30 + Math.random() * 15 + (i * 8)),
      'WhatsApp': Math.floor(15 + Math.random() * 10 + (i * 15)),
      'CM Helpline': Math.floor(20 + Math.random() * 5 + (i * 2)),
    }));
  }, []);

  const handleDescriptionBlur = async () => {
    if (formData.description.length > 20 && !formData.department) {
      setIsAutoSuggesting(true);
      const suggestions = await autoCategorizeGrievance(formData.description);
      if (suggestions) {
        setFormData(prev => ({
          ...prev,
          department: suggestions.department || prev.department,
          category: suggestions.category || prev.category,
          priority: suggestions.priority || prev.priority
        }));
      }
      setIsAutoSuggesting(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => {
      const newGrievance: Grievance = {
        id: Math.random().toString(36).substr(2, 9),
        ticketNumber: `GUJ-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
        title: formData.title, description: formData.description,
        department: formData.department || 'General Administration',
        category: formData.category || 'Other',
        status: GrievanceStatus.PENDING,
        channel: formData.channel,
        createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
        citizenName: formData.citizenName, contactNumber: formData.contactNumber,
        district: formData.district, taluka: formData.taluka,
        slaDeadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        priority: formData.priority
      };
      onAddGrievance(newGrievance);
      setFormData({ title: '', description: '', department: '', category: '', district: '', taluka: '', priority: 'MEDIUM', citizenName: '', contactNumber: '', channel: 'CALL' });
      setIsSubmitting(false);
    }, 1200);
  };

  if (activeTab === 'track') {
    return (
      <div className="space-y-10 animate-fade-in py-6">
        <header>
          <h2 className="text-4xl font-black text-slate-900 tracking-tight">Case Dispatch Monitor</h2>
          <p className="text-lg text-slate-500 font-medium">Tracking lifecycle events for cases registered via this terminal.</p>
        </header>

        <div className="grid grid-cols-1 gap-6">
          {grievances.map(g => (
            <div key={g.id} className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm flex items-center justify-between group">
              <div className="flex items-center gap-6">
                <div className="w-14 h-14 bg-slate-900 text-white rounded-2xl flex items-center justify-center font-black text-xs">
                   {g.ticketNumber.split('-').pop()}
                </div>
                <div>
                  <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest">{g.citizenName} • {g.contactNumber}</p>
                  <h3 className="text-xl font-black text-slate-900">{g.title}</h3>
                  <div className="flex items-center gap-3 mt-2">
                    <span className={`text-[9px] px-3 py-1 rounded-full font-black uppercase tracking-wider ${STATUS_COLORS[g.status]}`}>{g.status}</span>
                    <span className="text-[10px] text-slate-400 font-bold uppercase flex items-center gap-2">
                       <i className="fa-solid fa-route"></i> {g.channel}
                    </span>
                  </div>
                </div>
              </div>
              <button onClick={() => setSelectedGrievance(g)} className="px-6 py-2 bg-slate-50 hover:bg-slate-900 hover:text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all">Audit Log</button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (activeTab === 'register') {
    return (
      <div className="max-w-4xl mx-auto space-y-10 animate-fade-in py-10">
        <header className="text-center">
           <h2 className="text-5xl font-black text-slate-900 tracking-tight mb-2">Registration Desk</h2>
           <p className="text-lg text-slate-500 font-medium">New grievance intake on behalf of citizen.</p>
        </header>
        
        <form onSubmit={handleSubmit} className="bg-white rounded-[3rem] shadow-2xl p-12 border border-slate-100 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Intake Channel</label>
              <select required value={formData.channel} onChange={e => setFormData({...formData, channel: e.target.value as GrievanceChannel})} className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-xl font-bold">
                <option value="CALL">Call Center</option>
                <option value="WHATSAPP">WhatsApp Submission</option>
                <option value="WEB">Web Interface</option>
                <option value="CM_HELPLINE">CM Helpline Desk</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Citizen Full Name</label>
              <input required type="text" value={formData.citizenName} onChange={e => setFormData({...formData, citizenName: e.target.value})} className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-xl font-bold" />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Citizen Mobile No.</label>
              <input required type="text" value={formData.contactNumber} onChange={e => setFormData({...formData, contactNumber: e.target.value})} className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-xl font-bold" />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">District</label>
              <select required value={formData.district} onChange={e => setFormData({...formData, district: e.target.value})} className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-xl font-bold">
                <option value="">Select District</option>
                {DISTRICTS.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div className="space-y-2 md:col-span-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Issue Brief</label>
              <input required type="text" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-xl font-bold" />
            </div>
            <div className="space-y-2 md:col-span-2">
              <label className="flex justify-between items-center text-[10px] font-black text-slate-400 uppercase tracking-widest">
                Comprehensive Description
                {isAutoSuggesting && <span className="text-blue-600 animate-pulse">AI Classifying...</span>}
              </label>
              <textarea required rows={4} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} onBlur={handleDescriptionBlur} className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold" />
            </div>
          </div>
          <button type="submit" disabled={isSubmitting} className="w-full py-5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-black uppercase tracking-widest shadow-xl">
            {isSubmitting ? 'Registering...' : 'Dispatch to Department'}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-10 animate-fade-in py-6">
      <header>
        <h2 className="text-4xl font-black text-slate-900 tracking-tight">Operator Hub</h2>
        <p className="text-lg text-slate-500 font-medium">Terminal Op-12 Active • Managing state-wide grievance intake.</p>
      </header>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { label: 'Registered Today', val: grievances.filter(g => new Date(g.createdAt).toDateString() === new Date().toDateString()).length, color: 'text-indigo-600', icon: 'fa-file-circle-plus' },
          { label: 'Active Dispatches', val: grievances.length, color: 'text-blue-600', icon: 'fa-truck-fast' },
          { label: 'Helpdesk Success', val: '98.2%', color: 'text-emerald-600', icon: 'fa-star' }
        ].map((s, i) => (
          <div key={i} className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm flex items-center justify-between group hover:shadow-md transition-shadow">
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{s.label}</p>
              <p className={`text-3xl font-black ${s.color}`}>{s.val}</p>
            </div>
            <i className={`fa-solid ${s.icon} text-slate-100 text-4xl group-hover:scale-110 transition-transform`}></i>
          </div>
        ))}
      </div>

      {/* Analytics Group: Current Volume & MoM Trends */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {/* Source Intake Totals */}
        <div className="bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden flex flex-col h-full">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-xl font-black text-slate-900 tracking-tight">Source Intake Analytics</h3>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Total operational volume</p>
            </div>
            <div className="flex items-center gap-2 bg-slate-50 px-4 py-2 rounded-xl">
               <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
               <span className="text-[10px] font-black text-slate-500 uppercase">Live Feed</span>
            </div>
          </div>
          
          <div className="flex-1 min-h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={channelTotals} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f1f5f9" />
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 11, fontWeight: 800, fill: '#64748b' }} width={100} />
                <RechartsTooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 8px 24px rgba(0,0,0,0.1)' }} />
                <Bar dataKey="value" radius={[0, 10, 10, 0]} barSize={24}>
                  {channelTotals.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Month-on-Month Trends & Forecast */}
        <div className="bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden flex flex-col h-full">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-xl font-black text-slate-900 tracking-tight">Channel Performance Trends (MoM)</h3>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">User-friendliness & Usage Forecast</p>
            </div>
            <span className="px-3 py-1 bg-indigo-50 text-indigo-600 text-[10px] font-black uppercase rounded-lg">Historical Analysis</span>
          </div>

          <div className="flex-1 min-h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={momData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 11, fontWeight: 800, fill: '#64748b' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fontWeight: 800, fill: '#64748b' }} />
                <RechartsTooltip 
                  contentStyle={{ borderRadius: 16, border: 'none', boxShadow: '0 15px 40px rgba(0,0,0,0.08)' }}
                  cursor={{ fill: '#f8fafc' }}
                />
                <Legend iconType="circle" wrapperStyle={{ paddingTop: 20, fontSize: 10, fontWeight: 800, textTransform: 'uppercase' }} />
                <Bar dataKey="Call Center" stackId="a" fill={channelColors.CALL} radius={[0, 0, 0, 0]} />
                <Bar dataKey="Web Portal" stackId="a" fill={channelColors.WEB} radius={[0, 0, 0, 0]} />
                <Bar dataKey="WhatsApp" stackId="a" fill={channelColors.WHATSAPP} radius={[0, 0, 0, 0]} />
                <Bar dataKey="CM Helpline" stackId="a" fill={channelColors.CM_HELPLINE} radius={[10, 10, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-6 p-4 bg-emerald-50 rounded-2xl border border-emerald-100 flex items-center gap-4">
             <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-emerald-600 shadow-sm">
                <i className="fa-solid fa-chart-line"></i>
             </div>
             <div>
                <p className="text-[10px] font-black text-emerald-800 uppercase tracking-widest">Growth Forecast</p>
                <p className="text-xs font-bold text-emerald-900/70">WhatsApp usage has increased by <b>22%</b> this quarter, indicating it is becoming the preferred high-accessibility channel.</p>
             </div>
          </div>
        </div>
      </div>

      {/* Facilitations and Activity Log */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-10">
        <div className="xl:col-span-2 space-y-6">
          <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">Recent Facilitations</h3>
          {grievances.slice(0, 4).map(g => (
             <div key={g.id} className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm hover:border-indigo-200 transition-all flex items-center justify-between group">
                <div className="flex items-center gap-6">
                   <div className="w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400 group-hover:text-indigo-500 group-hover:bg-indigo-50 transition-all">
                      <i className="fa-solid fa-user-tag text-lg"></i>
                   </div>
                   <div>
                      <p className="text-xs font-black text-slate-400 uppercase mb-1">{g.ticketNumber} • {g.channel}</p>
                      <h4 className="text-xl font-black text-slate-900">{g.title}</h4>
                      <p className="text-xs font-bold text-indigo-600 mt-1 uppercase">For: {g.citizenName}</p>
                   </div>
                </div>
                <button onClick={() => setSelectedGrievance(g)} className="px-6 py-2 bg-indigo-50 text-indigo-600 rounded-xl text-[10px] font-black uppercase hover:bg-indigo-600 hover:text-white transition-all">Inspect</button>
             </div>
          ))}
        </div>

        <div className="space-y-6">
          <div className="bg-slate-900 p-8 rounded-[2.5rem] text-white">
             <h3 className="text-lg font-black mb-4">Operator Handbook</h3>
             <p className="text-sm font-medium opacity-70 mb-8 leading-relaxed">Always verify the citizen mobile number via OTP before final submission. Intake channel tracking is mandatory.</p>
             <button className="w-full py-4 bg-white/10 text-white rounded-xl text-[10px] font-black uppercase hover:bg-white hover:text-slate-900 transition-all">Download SOP</button>
          </div>
        </div>
      </div>

      {/* Enhanced Audit Modal */}
      {selectedGrievance && (
        <div className="fixed inset-0 z-50 flex items-center justify-end bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-4xl h-full bg-white shadow-2xl animate-slide-in-right flex flex-col rounded-[3rem] overflow-hidden">
            {/* Modal Header */}
            <div className="p-10 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
              <div>
                <div className="flex items-center gap-3 mb-2">
                   <span className={`text-[10px] px-3 py-1 rounded-full font-black uppercase tracking-[0.2em] ${STATUS_COLORS[selectedGrievance.status]}`}>
                     {selectedGrievance.status.replace('_', ' ')}
                   </span>
                   <span className={`text-[10px] px-3 py-1 rounded-full font-black uppercase tracking-[0.2em] ${PRIORITY_COLORS[selectedGrievance.priority]}`}>
                     {selectedGrievance.priority} Priority
                   </span>
                </div>
                <h3 className="text-3xl font-black text-slate-900 tracking-tighter">
                  Case Audit: {selectedGrievance.ticketNumber}
                </h3>
              </div>
              <button 
                onClick={() => setSelectedGrievance(null)} 
                className="w-12 h-12 bg-white border border-slate-200 rounded-2xl flex items-center justify-center text-slate-400 hover:text-red-500 transition-all shadow-sm"
              >
                <i className="fa-solid fa-xmark text-lg"></i>
              </button>
            </div>

            {/* Modal Content */}
            <div className="flex-1 overflow-y-auto p-12 space-y-12">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                {/* Main Content Area */}
                <div className="lg:col-span-2 space-y-10">
                  <section>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Brief Information</p>
                    <h4 className="text-2xl font-black text-slate-900 mb-2">{selectedGrievance.title}</h4>
                    <div className="p-8 bg-slate-50 rounded-[2rem] border border-slate-100 text-slate-700 font-bold leading-relaxed italic">
                      "{selectedGrievance.description}"
                    </div>
                  </section>

                  <section className="grid grid-cols-2 gap-6">
                    <div className="p-6 bg-white border border-slate-100 rounded-2xl shadow-sm">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Department</p>
                      <p className="text-sm font-black text-slate-900">{selectedGrievance.department}</p>
                    </div>
                    <div className="p-6 bg-white border border-slate-100 rounded-2xl shadow-sm">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Category</p>
                      <p className="text-sm font-black text-slate-900">{selectedGrievance.category}</p>
                    </div>
                    <div className="p-6 bg-white border border-slate-100 rounded-2xl shadow-sm">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">District</p>
                      <p className="text-sm font-black text-slate-900">{selectedGrievance.district}</p>
                    </div>
                    <div className="p-6 bg-white border border-slate-100 rounded-2xl shadow-sm">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Taluka/Region</p>
                      <p className="text-sm font-black text-slate-900">{selectedGrievance.taluka}</p>
                    </div>
                  </section>

                  {selectedGrievance.resolutionRemarks && (
                    <section>
                      <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-4">Official Resolution Remarks</p>
                      <div className="p-8 bg-emerald-50 rounded-[2rem] border border-emerald-100 text-emerald-900 font-bold leading-relaxed">
                        {selectedGrievance.resolutionRemarks}
                      </div>
                    </section>
                  )}
                </div>

                {/* Sidebar Info Area */}
                <div className="space-y-8">
                  <section className="p-8 bg-indigo-50 rounded-[2.5rem] border border-indigo-100">
                    <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-6">Citizen Metadata</p>
                    <div className="space-y-6">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-indigo-600 shadow-sm">
                          <i className="fa-solid fa-user"></i>
                        </div>
                        <div>
                          <p className="text-[10px] font-black text-slate-400 uppercase">Full Name</p>
                          <p className="text-sm font-black text-slate-900">{selectedGrievance.citizenName}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-indigo-600 shadow-sm">
                          <i className="fa-solid fa-phone"></i>
                        </div>
                        <div>
                          <p className="text-[10px] font-black text-slate-400 uppercase">Contact No.</p>
                          <p className="text-sm font-black text-slate-900">{selectedGrievance.contactNumber}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-indigo-600 shadow-sm">
                          <i className="fa-solid fa-paper-plane"></i>
                        </div>
                        <div>
                          <p className="text-[10px] font-black text-slate-400 uppercase">Intake Channel</p>
                          <p className="text-sm font-black text-slate-900">{selectedGrievance.channel}</p>
                        </div>
                      </div>
                    </div>
                  </section>

                  <section className="p-8 bg-slate-900 rounded-[2.5rem] text-white">
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-6">Service Timeline</p>
                    <div className="space-y-6">
                      <div className="flex gap-4">
                        <div className="flex flex-col items-center">
                          <div className="w-3 h-3 bg-emerald-500 rounded-full mt-1"></div>
                          <div className="w-0.5 h-full bg-white/10 my-1"></div>
                        </div>
                        <div>
                          <p className="text-[10px] font-black text-slate-500 uppercase">Created On</p>
                          <p className="text-sm font-bold">{new Date(selectedGrievance.createdAt).toLocaleString()}</p>
                        </div>
                      </div>
                      <div className="flex gap-4">
                        <div className="flex flex-col items-center">
                          <div className="w-3 h-3 bg-blue-500 rounded-full mt-1"></div>
                          <div className="w-0.5 h-full bg-white/10 my-1"></div>
                        </div>
                        <div>
                          <p className="text-[10px] font-black text-slate-500 uppercase">Last Activity</p>
                          <p className="text-sm font-bold">{new Date(selectedGrievance.updatedAt).toLocaleString()}</p>
                        </div>
                      </div>
                      <div className="flex gap-4">
                        <div className="flex flex-col items-center">
                          <div className="w-3 h-3 bg-rose-500 rounded-full mt-1"></div>
                        </div>
                        <div>
                          <p className="text-[10px] font-black text-slate-500 uppercase">SLA Deadline</p>
                          <p className="text-sm font-bold text-rose-300">{new Date(selectedGrievance.slaDeadline).toLocaleString()}</p>
                        </div>
                      </div>
                    </div>
                  </section>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-10 bg-slate-50 border-t border-slate-200 flex justify-end gap-4">
              <button 
                onClick={() => setSelectedGrievance(null)}
                className="px-10 py-4 bg-white border border-slate-200 text-slate-900 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-50 transition-all"
              >
                Close Audit
              </button>
              <button 
                className="px-10 py-4 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl hover:bg-slate-800 transition-all flex items-center gap-2"
              >
                <i className="fa-solid fa-print"></i> Generate Report
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CitizenDashboard;
