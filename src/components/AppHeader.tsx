/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useAppStore } from '../lib/store';
import { ArrowLeft, Bell, Key, Menu, ShieldCheck, UserCheck, UserPlus, X } from 'lucide-react';

export default function AppHeader() {
  const { 
    activeUser, 
    activeTab, 
    setActiveTab,
    activeLeadId,
    setActiveLeadId,
    activeProjectId,
    setActiveProjectId,
    stats,
    offlineMode,
    toggleOfflineMode,
    logout,
    createUser
  } = useAppStore();

  const [isOpenDropdown, setIsOpenDropdown] = useState(false);
  const [isOpenNotifications, setIsOpenNotifications] = useState(false);

  // User Creator States
  const [isOpenCreateUser, setIsOpenCreateUser] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('password');
  const [role, setRole] = useState('');
  const [createError, setCreateError] = useState<string | null>(null);
  const [createSuccess, setCreateSuccess] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleCreateUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !phone.trim() || !password.trim() || !role) {
      setCreateError('Please complete all form fields.');
      return;
    }
    setCreateError(null);
    setCreateSuccess(null);
    setIsSubmitting(true);

    try {
      const result = await createUser({
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password: password.trim(),
        role
      });

      if (result.success) {
        setCreateSuccess(`Successfully created user ${result.user?.full_name}!`);
        setFullName('');
        setEmail('');
        setPhone('');
        setPassword('password');
        setTimeout(() => {
          setIsOpenCreateUser(false);
          setCreateSuccess(null);
        }, 2200);
      } else {
        setCreateError(result.error || 'Failed to create user.');
      }
    } catch (err: any) {
      setCreateError(err.message || 'Operation failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBack = () => {
    if (activeLeadId) {
      setActiveLeadId(null);
    } else if (activeProjectId) {
      setActiveProjectId(null);
    }
  };

  const getScreenTitle = () => {
    if (activeLeadId) return "Lead Details";
    if (activeProjectId) return "Project Inventory";
    
    switch (activeTab) {
      case 'dashboard': return 'ImCRM';
      case 'leads': return 'Leads System';
      case 'cold-calling': return 'Cold Calling Pipeline';
      case 'projects': return 'Builder Portfolios';
      case 'reports': return 'Performance Reports';
      default: return 'ImCRM';
    }
  };

  const currentRoleLabel = (role: string) => {
    switch (role) {
      case 'super_admin': return 'Super Admin';
      case 'company_owner': return 'Company Owner';
      case 'manager': return 'Branch Manager';
      case 'sales_executive': return 'Sales Executive (John)';
      case 'telecaller': return 'Telecaller (Sara)';
      default: return role;
    }
  };

  const activeUserAlerts = stats ? (stats.followupsDueToday + stats.overdueFollowups) : 0;

  return (
    <header className="sticky top-0 w-full h-16 flex items-center justify-between px-5 bg-white border-b border-border-color/60 z-40 select-none">
      {/* Left section: Hamburger / Back button */}
      <div className="flex items-center space-x-2">
        {(activeLeadId || activeProjectId) ? (
          <button 
            onClick={handleBack}
            className="w-10 h-10 flex items-center justify-center rounded-full bg-input-bg active:scale-95 transition-transform border border-border-color"
            id="header-back-btn"
          >
            <ArrowLeft className="w-5 h-5 text-primary-navy" />
          </button>
        ) : (
          <div className="w-10 h-10 flex items-center justify-center rounded-full bg-primary-navy shadow-inner">
            <span className="text-white text-xs font-display font-black tracking-wider">iM</span>
          </div>
        )}
      </div>

      {/* Center: Title / Logo */}
      <div className="text-center flex-1">
        <h1 className="text-base font-display font-semibold tracking-tight text-primary-navy uppercase">
          {getScreenTitle()}
        </h1>
        {activeTab === 'dashboard' && !activeLeadId && !activeProjectId && (
          <span className="text-[10px] text-premium-gold font-medium tracking-widest block -mt-1 font-display">
            REALTY OS
          </span>
        )}
      </div>

      {/* Right section: Icons + Avatar */}
      <div className="flex items-center space-x-2 relative">
        {/* Offline indicator */}
        <button 
          onClick={toggleOfflineMode}
          className={`px-2 py-1 rounded text-[9px] uppercase font-bold tracking-wider transition-colors ${
            offlineMode 
              ? 'bg-danger text-white animate-pulse' 
              : 'bg-emerald-50 text-emerald-600 border border-emerald-200'
          }`}
          title="Toggle Connection State"
          id="offline-toggle-btn"
        >
          {offlineMode ? 'Offline' : 'Online'}
        </button>

        {/* Notifications */}
        <div className="relative">
          <button 
            onClick={() => setIsOpenNotifications(!isOpenNotifications)}
            className="w-10 h-10 flex items-center justify-center rounded-full bg-input-bg hover:bg-border-color/25 transition-colors border border-border-color/60"
            id="notifications-bell"
          >
            <Bell className="w-5 h-5 text-text-secondary" />
            {activeUserAlerts > 0 && (
              <span className="absolute top-1 right-1 w-4.5 h-4.5 bg-danger rounded-full flex items-center justify-center text-[9px] font-bold text-white border-2 border-white animate-bounce">
                {activeUserAlerts}
              </span>
            )}
          </button>

          {/* Notifications Dropdown Panel */}
          {isOpenNotifications && (
            <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl border border-border-color shadow-lg p-4 z-50 text-left animate-fade-in">
              <div className="flex justify-between items-center mb-2 pb-2 border-b border-border-color/50">
                <span className="text-xs font-semibold text-primary-navy">Action Center Alerts</span>
                <span className="text-[9px] px-2 py-0.5 rounded-full bg-input-bg text-text-secondary">Today</span>
              </div>
              <div className="space-y-3 max-h-56 overflow-y-auto custom-scroll text-xs">
                {stats && stats.followupsDueToday > 0 ? (
                  <div className="flex items-start space-x-2 p-2 rounded-lg bg-warning/10 border-l-4 border-warning">
                    <div className="flex-1">
                      <p className="font-semibold text-primary-navy">Follow-ups Due Today</p>
                      <p className="text-[10px] text-text-secondary">You have {stats.followupsDueToday} followups scheduled for today.</p>
                    </div>
                  </div>
                ) : null}

                {stats && stats.overdueFollowups > 0 ? (
                  <div className="flex items-start space-x-2 p-2 rounded-lg bg-danger/10 border-l-4 border-danger">
                    <div className="flex-1">
                      <p className="font-semibold text-primary-navy">Overdue Task Alert!</p>
                      <p className="text-[10px] text-text-secondary">You missed {stats.overdueFollowups} scheduled lead callbacks.</p>
                    </div>
                  </div>
                ) : null}

                {stats && stats.siteVisitsToday > 0 ? (
                  <div className="flex items-start space-x-2 p-2 rounded-lg bg-info/10 border-l-4 border-info">
                    <div className="flex-1">
                      <p className="font-semibold text-primary-navy">Site Visits Today</p>
                      <p className="text-[10px] text-text-secondary">You are hosting {stats.siteVisitsToday} physical project tours today.</p>
                    </div>
                  </div>
                ) : null}

                {(!stats || (stats.followupsDueToday === 0 && stats.overdueFollowups === 0 && stats.siteVisitsToday === 0)) && (
                  <p className="text-center py-4 text-text-secondary text-[11px]">All clear! No current tasks require escalation.</p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Profile User avatar swapper */}
        <div className="relative">
          <button 
            onClick={() => setIsOpenDropdown(!isOpenDropdown)}
            className="w-10 h-10 rounded-full overflow-hidden border-2 border-premium-gold shadow cursor-pointer active:scale-90 transition-transform flex items-center justify-center bg-input-bg"
            id="profile-dropdown-btn"
          >
            {activeUser?.avatar_url ? (
              <img 
                src={activeUser.avatar_url} 
                alt={activeUser.full_name} 
                className="w-full h-full object-cover" 
                referrerPolicy="no-referrer"
              />
            ) : (
              <span className="text-xs font-semibold text-primary-navy">
                {activeUser?.full_name?.substring(0, 2).toUpperCase()}
              </span>
            )}
          </button>

          {/* User Profile & Log Out dropdown */}
          {isOpenDropdown && (
            <div className="absolute right-0 mt-2 w-60 bg-white rounded-3xl border border-border-color shadow-xl p-4.5 z-50 animate-fade-in text-left">
              <div className="mb-3 flex items-center space-x-2.5">
                <div className="w-8 h-8 rounded-full overflow-hidden border border-premium-gold bg-slate-100 flex items-center justify-center shrink-0">
                  {activeUser?.avatar_url ? (
                    <img 
                      src={activeUser.avatar_url} 
                      alt={activeUser.full_name} 
                      className="w-full h-full object-cover" 
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <span className="text-[10px] font-bold text-primary-navy">
                      {activeUser?.full_name?.substring(0, 2).toUpperCase()}
                    </span>
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-primary-navy truncate">{activeUser?.full_name}</p>
                  <p className="text-[9px] text-text-secondary truncate">{activeUser?.email}</p>
                </div>
              </div>

              <div className="h-[1px] bg-border-color/60 mb-3" />

              {activeUser && ['super_admin', 'company_owner', 'manager'].includes(activeUser.role) && (
                <>
                  <button
                    onClick={() => {
                      setIsOpenDropdown(false);
                      setFullName('');
                      setEmail('');
                      setPhone('');
                      setPassword('password');
                      const defaultRole = activeUser.role === 'super_admin' 
                        ? 'company_owner' 
                        : activeUser.role === 'company_owner' 
                        ? 'manager' 
                        : 'sales_executive';
                      setRole(defaultRole);
                      setCreateError(null);
                      setCreateSuccess(null);
                      setIsOpenCreateUser(true);
                    }}
                    className="w-full h-9 mb-3 bg-[#0B1F33]/5 hover:bg-[#0B1F33]/10 text-primary-navy border border-border-color rounded-xl text-xs font-bold uppercase tracking-wider active:scale-[0.98] transition-all flex items-center justify-center space-x-1.5 cursor-pointer font-display"
                    id="header-create-user-trigger-btn"
                  >
                    <UserPlus className="w-3.5 h-3.5 text-premium-gold" />
                    <span>Create User Workspace</span>
                  </button>
                  <div className="h-[1px] bg-border-color/30 mb-3" />
                </>
              )}
              
              <div className="bg-[#F8FAFC] rounded-2xl p-2.5 mb-3 border border-slate-100">
                <div className="flex justify-between items-center text-[9px] mb-1">
                  <span className="font-bold uppercase text-slate-400 tracking-wider">Database Security</span>
                  <span className="px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold uppercase text-[7px] tracking-wide">Verified</span>
                </div>
                <div className="flex items-center space-x-1.5 mt-0.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-premium-gold" />
                  <span className="text-[10px] font-bold text-primary-navy uppercase tracking-wider font-display">
                    {currentRoleLabel(activeUser?.role || '')}
                  </span>
                </div>
              </div>

              <button
                onClick={() => {
                  setIsOpenDropdown(false);
                  logout();
                }}
                className="w-full h-9 bg-red-50 hover:bg-red-100 text-red-600 border border-red-100 text-center rounded-xl text-xs font-bold uppercase tracking-wider active:scale-95 transition-transform flex items-center justify-center space-x-1 cursor-pointer animate-fade-in"
                id="header-logout-btn"
              >
                <span>Sign Out Workspace</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Create User Dialog Modal */}
      {isOpenCreateUser && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4" id="create-user-modal">
          <div className="bg-white rounded-[28px] border border-border-color w-full max-w-sm p-6 shadow-2xl relative animate-fade-in text-left">
            {/* Header */}
            <div className="flex items-center justify-between mb-4 border-b border-border-color/50 pb-3">
              <div className="flex items-center space-x-2">
                <UserCheck className="w-5 h-5 text-premium-gold" />
                <h3 className="text-sm font-display font-bold text-primary-navy uppercase tracking-tight">Create Workspace User</h3>
              </div>
              <button 
                onClick={() => setIsOpenCreateUser(false)}
                className="w-7 h-7 flex items-center justify-center rounded-full bg-input-bg hover:bg-border-color/25 active:scale-90 transition-transform cursor-pointer"
                id="close-create-user-modal"
              >
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>

            {/* Error / Success message */}
            {createError && (
              <div className="p-2.5 rounded-xl bg-red-50 text-red-600 border border-red-100 text-[10px] font-bold mb-4 leading-normal">
                {createError}
              </div>
            )}
            {createSuccess && (
              <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-100 text-[10px] font-bold mb-4 leading-normal">
                {createSuccess}
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleCreateUserSubmit} className="space-y-4">
              <div>
                <label className="text-[9px] font-extrabold uppercase tracking-wider text-slate-500 block mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Robert Downey"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="neu-input w-full px-3.5 h-10 bg-[#F8FAFC] text-xs font-semibold text-primary-navy placeholder-slate-400 outline-none border border-slate-200 focus:border-premium-gold leading-none rounded-xl"
                  id="create-user-fullname"
                />
              </div>

              <div>
                <label className="text-[9px] font-extrabold uppercase tracking-wider text-slate-500 block mb-1">
                  Work Email
                </label>
                <input
                  type="email"
                  required
                  placeholder="e.g. robert@imcrm.co"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="neu-input w-full px-3.5 h-10 bg-[#F8FAFC] text-xs font-semibold text-primary-navy placeholder-slate-400 outline-none border border-slate-200 focus:border-premium-gold leading-none rounded-xl"
                  id="create-user-email"
                />
              </div>

              <div>
                <label className="text-[9px] font-extrabold uppercase tracking-wider text-slate-500 block mb-1">
                  Phone Number
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. +91 98765 43210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="neu-input w-full px-3.5 h-10 bg-[#F8FAFC] text-xs font-semibold text-primary-navy placeholder-slate-400 outline-none border border-slate-200 focus:border-premium-gold leading-none rounded-xl"
                  id="create-user-phone"
                />
              </div>

              <div>
                <label className="text-[9px] font-extrabold uppercase tracking-wider text-slate-500 block mb-2">
                  Workspace Access Password
                </label>
                <input
                  type="text"
                  required
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="neu-input w-full px-3.5 h-10 bg-[#F8FAFC] text-xs font-semibold text-primary-navy placeholder-slate-400 outline-none border border-slate-200 focus:border-premium-gold leading-none rounded-xl"
                  id="create-user-password"
                />
              </div>

              <div>
                <label className="text-[9px] font-extrabold uppercase tracking-wider text-slate-500 block mb-1">
                  System Permission Role
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="neu-input w-full px-3.5 h-10 bg-[#F8FAFC] text-xs font-semibold text-primary-navy outline-none border border-slate-200 focus:border-premium-gold rounded-xl cursor-pointer"
                  id="create-user-role-select"
                >
                  {activeUser?.role === 'super_admin' && (
                    <>
                      <option value="company_owner">Company Owner</option>
                      <option value="manager">Team Leader</option>
                      <option value="sales_executive">Sales Executive</option>
                    </>
                  )}
                  {activeUser?.role === 'company_owner' && (
                    <>
                      <option value="manager">Team Leader</option>
                      <option value="sales_executive">Sales Executive</option>
                    </>
                  )}
                  {activeUser?.role === 'manager' && (
                    <option value="sales_executive">Sales Executive</option>
                  )}
                </select>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-11 neu-button-gold text-xs font-bold uppercase tracking-widest active:scale-95 disabled:opacity-50 transition-all border-none mt-2 flex items-center justify-center space-x-1 cursor-pointer"
                id="create-user-submit-btn"
              >
                <span>{isSubmitting ? 'Creating User...' : 'Provision User Access'}</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </header>
  );
}
