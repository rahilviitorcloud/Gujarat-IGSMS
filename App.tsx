
import React, { useState, useMemo } from 'react';
import { UserRole, User, Grievance, GrievanceStatus } from './types';
import Sidebar from './components/Sidebar';
import CitizenDashboard from './views/CitizenDashboard';
import OfficerDashboard from './views/OfficerDashboard';
import AnalyticsOverview from './views/AnalyticsOverview';
import ProfileView from './views/ProfileView';
import Navbar from './components/Navbar';
import FloatingChatbot from './components/FloatingChatbot';

const INITIAL_GRIEVANCES: Grievance[] = [
  {
    id: '1', ticketNumber: 'GUJ-2023-8821', title: 'Water pipe leakage in Sector 24', description: 'The main supply pipe is leaking for the last 3 days causing significant water waste.', department: 'Water Resources', category: 'Pipeline Leakage', status: GrievanceStatus.IN_PROGRESS, channel: 'CALL', createdAt: '2023-11-20T10:00:00Z', updatedAt: '2023-11-21T14:30:00Z', citizenName: 'Jayesh Patel', contactNumber: '9876543210', district: 'Gandhinagar', taluka: 'Gandhinagar', slaDeadline: '2023-11-23T10:00:00Z', priority: 'MEDIUM'
  },
  {
    id: '2', ticketNumber: 'GUJ-2023-1044', title: 'Garbage Collection Irregularity', description: 'Door to door garbage collection vehicle has not visited our society for the past 4 days.', department: 'Urban Development and Urban Housing', category: 'Sanitation', status: GrievanceStatus.PENDING, channel: 'WHATSAPP', createdAt: new Date(Date.now() - 1000 * 3600 * 72).toISOString(), updatedAt: new Date(Date.now() - 1000 * 3600 * 2).toISOString(), citizenName: 'Jayesh Patel', contactNumber: '9876543210', district: 'Ahmedabad', taluka: 'Ahmedabad City', slaDeadline: new Date(Date.now() - 1000 * 3600 * 4).toISOString(), priority: 'URGENT'
  },
  {
    id: '3', ticketNumber: 'GUJ-2023-4412', title: 'Potholes on Highway 41', description: 'Large potholes formed after recent rains near the bypass.', department: 'Roads and Buildings', category: 'Road Maintenance', status: GrievanceStatus.ASSIGNED, channel: 'CM_HELPLINE', createdAt: '2023-11-18T09:00:00Z', updatedAt: '2023-11-19T11:00:00Z', citizenName: 'Rajesh Mehta', contactNumber: '9876543211', district: 'Rajkot', taluka: 'Rajkot', slaDeadline: '2023-11-25T09:00:00Z', priority: 'HIGH'
  },
  {
    id: '4', ticketNumber: 'GUJ-2023-9901', title: 'Street Light Issue', description: 'Entire block street lights are off.', department: 'Urban Development and Urban Housing', category: 'Electricity', status: GrievanceStatus.RESOLVED, channel: 'WEB', createdAt: '2023-11-15T09:00:00Z', updatedAt: '2023-11-16T11:00:00Z', citizenName: 'Amin Khan', contactNumber: '9876543212', district: 'Surat', taluka: 'Surat', slaDeadline: '2023-11-17T09:00:00Z', priority: 'MEDIUM'
  }
];

const App: React.FC = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [grievances, setGrievances] = useState<Grievance[]>(INITIAL_GRIEVANCES);
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const handleLogin = (role: UserRole) => {
    const newUser: User = {
      id: role === UserRole.OPERATOR ? 'op-12' : (role === UserRole.OFFICER ? '101' : '500'),
      name: role === UserRole.OPERATOR ? 'Helpdesk Operator' : (role === UserRole.OFFICER ? 'Grievance Officer' : 'Chief Secretary'),
      role,
      department: role === UserRole.OFFICER ? 'Urban Development and Urban Housing' : undefined
    };
    setCurrentUser(newUser);
    setIsLoggedIn(true);
    setActiveTab('dashboard');
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setCurrentUser(null);
  };

  const updateGrievanceStatus = (id: string, status: GrievanceStatus, remarks?: string) => {
    setGrievances(prev => prev.map(g => 
      g.id === id ? { ...g, status, resolutionRemarks: remarks || g.resolutionRemarks, updatedAt: new Date().toISOString() } : g
    ));
  };

  const roleGrievances = useMemo(() => {
    if (!currentUser) return [];
    switch (currentUser.role) {
      case UserRole.OPERATOR:
        return grievances; 
      case UserRole.OFFICER:
        return grievances.filter(g => g.department === currentUser.department);
      case UserRole.CMO:
        return grievances;
      default:
        return grievances;
    }
  }, [grievances, currentUser]);

  const filteredGrievances = useMemo(() => {
    if (!searchQuery.trim()) return roleGrievances;
    const query = searchQuery.toLowerCase().trim();
    return roleGrievances.filter(g => 
      g.ticketNumber.toLowerCase().includes(query) || 
      g.title.toLowerCase().includes(query) || 
      g.description.toLowerCase().includes(query) ||
      g.citizenName.toLowerCase().includes(query)
    );
  }, [roleGrievances, searchQuery]);

  if (!isLoggedIn) {
    return (
      <div className="h-screen w-full bg-slate-900 flex flex-col items-center justify-center p-6 overflow-hidden relative">
        <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-orange-500/10 to-transparent pointer-events-none"></div>
        
        <div className="max-w-6xl w-full text-center space-y-12 relative z-10">
          <div className="space-y-6 flex flex-col items-center">
            <div className="inline-flex items-center gap-4 bg-white/5 border border-white/10 px-6 py-2 rounded-full backdrop-blur-md mb-2">
              <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse"></span>
              <p className="text-white/60 text-xs font-black uppercase tracking-[0.4em]">Integrated Gateway</p>
            </div>
            
            <h1 className="text-7xl xl:text-8xl font-black text-white tracking-tighter leading-[0.9]">
              IGSMS <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-orange-500 to-orange-600">Gujarat</span>
            </h1>

            <p className="text-xl text-slate-400 font-medium max-w-2xl mx-auto leading-relaxed mt-4">
              Empowering real-time governance through high-performance operator desks and transparent redressal.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { role: UserRole.OPERATOR, title: 'Operator Desk', desc: 'Case registration, service facilitation & helpdesk operations.', icon: 'fa-headset', color: 'from-blue-600 to-indigo-700' },
              { role: UserRole.OFFICER, title: 'Officer Portal', desc: 'Case lifecycle management, field investigations & data audits.', icon: 'fa-briefcase-medical', color: 'from-slate-700 to-slate-900' },
              { role: UserRole.CMO, title: 'IGSMS Portal', desc: 'District heatmaps, policy analytics & geospatial performance oversight.', icon: 'fa-shield-halved', color: 'from-orange-500 to-orange-700' }
            ].map((p, i) => (
              <button 
                key={i} 
                onClick={() => handleLogin(p.role)}
                className="group bg-white/5 border border-white/10 rounded-[3.5rem] p-10 text-left hover:bg-white/10 transition-all hover:-translate-y-2 hover:border-white/20 shadow-2xl relative overflow-hidden"
              >
                <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${p.color} flex items-center justify-center text-white text-2xl mb-8 shadow-xl group-hover:scale-110 transition-transform`}>
                  <i className={`fa-solid ${p.icon}`}></i>
                </div>
                <h3 className="text-2xl font-black text-white mb-3">{p.title}</h3>
                <p className="text-slate-400 font-medium leading-relaxed mb-10 text-sm">{p.desc}</p>
                <div className="flex items-center gap-3 text-[10px] font-black text-white uppercase tracking-widest opacity-60 group-hover:opacity-100 transition-all">
                  Secure Access <i className="fa-solid fa-arrow-right"></i>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-slate-50 font-sans overflow-hidden">
      <Sidebar role={currentUser!.role} activeTab={activeTab} onTabChange={setActiveTab} />
      
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar user={currentUser!} onRoleChange={handleLogin} onSearch={setSearchQuery} />
        
        <main className="flex-1 overflow-y-auto px-10 pb-10">
          <div className="max-w-7xl mx-auto py-6">
            <div className="mb-4 flex items-center justify-between px-2">
               <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${currentUser!.role === UserRole.CMO ? 'bg-orange-500 animate-pulse' : 'bg-blue-500'}`}></div>
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                    {currentUser!.role === UserRole.OPERATOR ? 'Active Operator Session • Terminal Op-12' : 
                     currentUser!.role === UserRole.OFFICER ? `Internal Officer Terminal: ${currentUser!.department}` : 
                     'Strategic State Oversight Mode'}
                  </span>
               </div>
               <button onClick={handleLogout} className="text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-red-500 transition-colors group flex items-center gap-2">
                 <i className="fa-solid fa-right-from-bracket group-hover:-translate-x-1 transition-transform"></i> Terminate Session
               </button>
            </div>

            <div className="animate-fade-in transition-all duration-500 transform">
              {activeTab === 'profile' ? (
                <ProfileView user={currentUser!} grievances={roleGrievances} onUpdateUser={(f) => setCurrentUser({...currentUser!, ...f})} />
              ) : currentUser!.role === UserRole.OPERATOR ? (
                <CitizenDashboard activeTab={activeTab} grievances={filteredGrievances} onAddGrievance={(g) => setGrievances([g, ...grievances])} />
              ) : currentUser!.role === UserRole.OFFICER ? (
                <OfficerDashboard activeTab={activeTab} user={currentUser!} grievances={filteredGrievances} onUpdateStatus={updateGrievanceStatus} />
              ) : (
                <AnalyticsOverview activeTab={activeTab} grievances={filteredGrievances} />
              )}
            </div>
          </div>
        </main>
      </div>

      <FloatingChatbot grievances={grievances} />
    </div>
  );
};

export default App;
