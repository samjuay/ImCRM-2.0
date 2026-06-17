/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useAppStore } from '../lib/store';
import { KeyRound, Mail, Shield, User, Landmark, Users, ClipboardCheck, MessageSquare } from 'lucide-react';
import { UserRole } from '../types';

export default function LoginScreen() {
  const { login, isLoading } = useAppStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setLocalError('Please enter both email and password.');
      return;
    }
    setLocalError(null);
    const result = await login(email.trim(), password.trim());
    if (!result.success) {
      setLocalError(result.error || 'Authentication failed. Please check your credentials.');
    }
  };

  const demoAccounts = [
    { email: 'admin@imcrm.co', label: 'Super Admin', icon: Shield, desc: 'Global Control & Operations' },
    { email: 'owner@imcrm.co', label: 'Company Owner', icon: Landmark, desc: 'Branding, Setup & Integrations' },
    { email: 'manager@imcrm.co', label: 'Branch Manager', icon: Users, desc: 'Team Monitoring & Approvals' },
    { email: 'sales@imcrm.co', label: 'Sales Executive', icon: ClipboardCheck, desc: 'Leads, Bookings & Followups' },
  ];

  const handleQuickSelect = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword('password');
    setLocalError(null);
  };

  return (
    <div className="absolute inset-0 bg-[#F1F5F9] flex flex-col justify-between p-6 z-50 overflow-y-auto custom-scroll">
      
      {/* Branding Header */}
      <div className="flex flex-col items-center mt-6 mb-4 text-center">
        <div className="w-14 h-14 bg-[#0B1F33] rounded-[20px] flex items-center justify-center text-white text-lg font-display font-black shadow-md border border-white/10 mb-3 animate-fade-in">
          iM
        </div>
        <h1 className="text-xl font-display font-black text-[#0B1F33] tracking-tight uppercase">
          IMCRM SYSTEM
        </h1>
        <p className="text-[10px] text-premium-gold font-bold tracking-widest uppercase font-display select-none -mt-0.5">
          Enterprise Realty OS
        </p>
      </div>

      {/* Main Authentication Form Card */}
      <div className="neu-flat p-6 bg-white border border-white/60 shadow-lg flex flex-col space-y-4">
        <div>
          <h2 className="text-sm font-semibold text-[#0B1F33] font-display">System Login</h2>
          <p className="text-[10px] text-text-secondary">Enter credentials to authenticate into your Workspace database.</p>
        </div>

        {localError && (
          <div className="p-2.5 rounded-xl bg-red-50 text-red-600 border border-red-100 text-[10px] font-bold text-center leading-normal">
            {localError}
          </div>
        )}

        <form onSubmit={handleFormSubmit} className="space-y-4">
          {/* Email Input */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-[#0B1F33] block">
              Work Email
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none">
                <Mail className="w-4 h-4 text-slate-400" />
              </span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@imcrm.co"
                className="neu-input w-full pl-10 pr-4 h-11 bg-[#F5F7FA] text-xs font-medium text-[#0B1F33] placeholder-slate-400 outline-none transition-all"
                id="login-email-input"
              />
            </div>
          </div>

          {/* Password Input */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-[#0B1F33] block">
              Access Password
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none">
                <KeyRound className="w-4 h-4 text-slate-400" />
              </span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="neu-input w-full pl-10 pr-4 h-11 bg-[#F5F7FA] text-xs font-medium text-[#0B1F33] placeholder-slate-400 outline-none transition-all"
                id="login-password-input"
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full h-11 neu-button-gold text-xs font-bold uppercase tracking-widest active:scale-95 disabled:opacity-50 transition-transform mt-3 border-none shadow-md flex items-center justify-center cursor-pointer"
            id="login-submit-btn"
          >
            {isLoading ? 'Verifying Session...' : 'Authenticate Access'}
          </button>
        </form>
      </div>

      {/* Quick Access Profiles Sections */}
      <div className="space-y-2 mt-4 mb-6">
        <p className="text-[9px] font-extrabold uppercase text-slate-500 tracking-wider text-center font-display">
          Database Quick Access Profiles
        </p>
        
        <div className="space-y-1.5 max-h-48 overflow-y-auto custom-scroll pr-1">
          {demoAccounts.map((account) => {
            const Icon = account.icon;
            return (
              <button
                key={account.email}
                onClick={() => handleQuickSelect(account.email)}
                className="w-full p-2 bg-white/70 hover:bg-white rounded-xl border border-white flex items-center space-x-2.5 transition-all active:scale-[0.98] text-left cursor-pointer"
              >
                <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">
                  <Icon className="w-3.5 h-3.5 text-[#C9A24D]" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-[#0B1F33] font-display">{account.label}</span>
                    <span className="text-[8px] text-slate-400 font-mono">{account.email.split('@')[0]}</span>
                  </div>
                  <p className="text-[9px] text-[#0B1F33]/60 truncate leading-none mt-0.5">{account.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
