
import React from 'react';
import { UserRole } from '../types';

interface SidebarProps {
  role: UserRole;
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ role, activeTab, onTabChange }) => {
  const operatorItems = [
    { id: 'dashboard', label: 'Operator Hub', icon: 'fa-gauge' },
    { id: 'register', label: 'Register Case', icon: 'fa-keyboard' },
    { id: 'track', label: 'Dispatch Monitor', icon: 'fa-truck-fast' },
    { id: 'profile', label: 'My Terminal', icon: 'fa-id-card' },
  ];

  const officerItems = [
    { id: 'dashboard', label: 'My Workspace', icon: 'fa-briefcase' },
    { id: 'pending', label: 'Active Queue', icon: 'fa-clock-rotate-left' },
    { id: 'resolved', label: 'Completed', icon: 'fa-check-circle' },
    { id: 'escalated', label: 'Critical Alerts', icon: 'fa-bolt' },
    { id: 'profile', label: 'My Profile', icon: 'fa-user-gear' },
  ];

  const cmoItems = [
    { id: 'dashboard', label: 'Live Insights', icon: 'fa-gauge-high' },
    { id: 'dept-wise', label: 'Depts Analytics', icon: 'fa-building-columns' },
    // { id: 'ranking', label: 'District Meter', icon: 'fa-gauge-high' },
    { id: 'reports', label: 'Intelligence', icon: 'fa-brain' },
    { id: 'profile', label: 'Admin Profile', icon: 'fa-shield-halved' },
  ];

  const items = role === UserRole.OPERATOR ? operatorItems : (role === UserRole.OFFICER ? officerItems : cmoItems);

  return (
    <div className="hidden md:flex flex-col w-80 h-[calc(100vh-2rem)] m-4 bg-slate-900 text-white rounded-[2.5rem] shadow-2xl sticky top-4">
      <div className="p-10">
        <div className="flex items-center space-x-5">
          <div className="w-14 h-14 bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl flex items-center justify-center font-black text-3xl shadow-lg shadow-orange-500/20 rotate-3">G</div>
          <div>
            <h1 className="text-2xl font-black tracking-tight leading-none uppercase">IGSMS</h1>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1.5 opacity-80">Gujarat State</p>
          </div>
        </div>
      </div>
      
      <nav className="flex-1 px-8 space-y-2">
        <p className="px-4 text-xs font-black text-slate-600 uppercase tracking-[0.2em] mb-6">Navigation</p>
        {items.map((item) => (
          <button
            key={item.id}
            onClick={() => onTabChange(item.id)}
            className={`w-full flex items-center space-x-5 px-5 py-4 rounded-2xl transition-all duration-300 group ${
              activeTab === item.id 
                ? 'bg-blue-600 text-white shadow-xl shadow-blue-600/20 scale-[1.02]' 
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors relative ${
               activeTab === item.id ? 'bg-white/20' : 'bg-slate-800 group-hover:bg-slate-700'
            }`}>
              <i className={`fa-solid ${item.icon} text-base`}></i>
            </div>
            <span className="font-bold text-base tracking-tight">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="p-8">
        <div className="bg-slate-800/50 backdrop-blur rounded-[2rem] p-6 border border-slate-700/50">
          <p className="text-xs text-slate-400 mb-5 leading-relaxed font-medium">Terminal Health</p>
          <div className="flex items-center gap-2 mb-4">
             <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
             <p className="text-[10px] font-black text-white uppercase">Encrypted Connection</p>
          </div>
          <button className="w-full py-3.5 bg-slate-700 text-white text-[10px] font-black rounded-xl transition-all uppercase tracking-widest shadow-lg">
            System Diag
          </button>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
