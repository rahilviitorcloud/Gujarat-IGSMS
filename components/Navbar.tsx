
import React, { useState, useEffect } from 'react';
import { User, UserRole } from '../types';

interface NavbarProps {
  user: User;
  onRoleChange: (role: UserRole) => void;
  onSearch: (query: string) => void;
}

const Navbar: React.FC<NavbarProps> = ({ user, onRoleChange, onSearch }) => {
  const [localSearch, setLocalSearch] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => onSearch(localSearch), 400);
    return () => clearTimeout(timer);
  }, [localSearch, onSearch]);

  const getRoleLabel = () => {
    if (user.role === UserRole.CMO) return 'State Administrator';
    if (user.role === UserRole.OFFICER) return 'Grievance Officer';
    // Returning null or empty for Operator to satisfy the request to remove "CITIZEN" 
    // and avoid redundant labeling as the name already states "Helpdesk Operator"
    return null;
  };

  return (
    <header className="px-6 py-4 flex items-center justify-between sticky top-0 z-40 bg-slate-50/80 backdrop-blur-xl border-b border-slate-100">
      <div className="flex-1 max-w-xl">
        <div className="relative group">
          <input 
            type="text" 
            placeholder="Quick search cases, schemes or districts... (Alt + K)" 
            className="w-full pl-12 pr-10 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-medium focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500/50 transition-all shadow-sm group-hover:shadow-md"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
          />
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors">
            <i className="fa-solid fa-magnifying-glass text-sm"></i>
          </div>
          <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2">
            {localSearch ? (
              <button onClick={() => setLocalSearch('')} className="text-slate-300 hover:text-slate-500">
                <i className="fa-solid fa-circle-xmark"></i>
              </button>
            ) : (
              <span className="text-[10px] font-black text-slate-300 border border-slate-200 px-1.5 py-0.5 rounded-md uppercase">Alt K</span>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center space-x-6">
        <div className="flex items-center gap-5">
          <button className="w-11 h-11 rounded-[14px] bg-white border border-slate-200 flex items-center justify-center text-slate-400 hover:text-blue-600 transition-all relative shadow-sm hover:shadow-md">
            <i className="fa-solid fa-bell-on text-lg text-[#475569]"></i>
            <span className="absolute top-2.5 right-2.5 w-3 h-3 bg-red-500 rounded-full border-2 border-white"></span>
          </button>

          <div className="h-8 w-[1px] bg-slate-200 mx-2"></div>

          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-black text-[#1e293b] tracking-tight leading-none">{user.name}</p>
              {getRoleLabel() && (
                <p className="text-[10px] font-bold text-blue-600 uppercase tracking-widest mt-1.5 opacity-80">
                  {getRoleLabel()}
                </p>
              )}
            </div>
            <div className="w-11 h-11 rounded-[14px] border-2 border-blue-600 bg-white flex items-center justify-center text-blue-700 text-sm font-black shadow-sm">
              {user.name.charAt(0)}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
