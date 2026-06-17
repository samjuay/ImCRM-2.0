/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { useAppStore } from './lib/store';
import AppHeader from './components/AppHeader';
import BottomNavigation from './components/BottomNavigation';
import DashboardScreen from './components/DashboardScreen';
import LeadsScreen from './components/LeadsScreen';
import ProjectsScreen from './components/ProjectsScreen';
import ColdCallingScreen from './components/ColdCallingScreen';
import ReportsScreen from './components/ReportsScreen';
import SkeletonLoader from './components/SkeletonLoader';
import LoginScreen from './components/LoginScreen';

export default function App() {
  const { 
    activeUser, 
    activeTab, 
    checkSession, 
    offlineMode 
  } = useAppStore();

  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    const bootstrap = async () => {
      try {
        await checkSession();
      } catch (e) {
        console.error("Session bootstrap failed", e);
      } finally {
        setIsInitializing(false);
      }
    };
    bootstrap();
  }, []);

  const renderActiveTabScreen = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardScreen />;
      case 'leads':
        return <LeadsScreen />;
      case 'cold-calling':
        return <ColdCallingScreen />;
      case 'projects':
        return <ProjectsScreen />;
      case 'reports':
        return <ReportsScreen />;
      default:
        return <DashboardScreen />;
    }
  };

  if (isInitializing) {
    return (
      <div className="min-h-screen bg-slate-100 flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 bg-[#0B1F33] rounded-3xl flex items-center justify-center text-white text-xl font-display font-black mb-4">
          iM
        </div>
        <h3 className="text-sm font-display font-semibold text-[#0B1F33] uppercase tracking-wider mb-2">Syncing ImCRM realty system...</h3>
        <SkeletonLoader type="profile" />
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-[#F1F5F9] flex items-center justify-center p-0 md:p-6 select-none font-sans overflow-y-auto">
      
      {/* Visual smartphone device casing container with the Geometric Balance design theme */}
      <div className="relative w-full h-screen md:h-[800px] md:w-[390px] bg-white md:rounded-[48px] md:shadow-[0_25px_50px_-12px_rgba(11,31,51,0.25)] md:border-[10px] md:border-[#0B1F33] flex flex-col overflow-hidden">
        
        {/* Smartphone visual notch spacer (Visible on desktop simulator) */}
        <div className="hidden md:flex absolute top-0 left-1/2 -translate-x-1/2 w-32 h-5 bg-[#0B1F33] rounded-b-xl z-50 items-center justify-around px-2">
          <div className="w-1.5 h-1.5 rounded-full bg-slate-700" />
          <div className="w-12 h-0.5 bg-slate-800 rounded-full" />
          <div className="w-1.5 h-1.5 rounded-full bg-slate-700" />
        </div>

        {!activeUser ? (
          <LoginScreen />
        ) : (
          <>
            {/* Header App sticky panel */}
            <AppHeader />

            {/* Primary Scrollable Workspace viewport containing respective system tabs */}
            <main className="flex-1 overflow-y-auto px-5 pt-4 pb-28 custom-scroll bg-[#F1F5F9] relative">
              
              {/* Offline local bar indicator */}
              {offlineMode && (
                <div className="mb-3.5 p-2 rounded-xl bg-red-100 text-red-700 border border-red-200 text-center text-[10px] font-bold uppercase tracking-wider animate-pulse flex items-center justify-center space-x-1.5">
                  <span>● Offline Mode: Simulating Offline local persistence</span>
                </div>
              )}

              {renderActiveTabScreen()}
            </main>

            {/* Bottom Floating Pill Navigation */}
            <BottomNavigation />
          </>
        )}
      </div>

      {/* Decorative Sidebar with instructions (Visible only on desktop screens for demonstration ease) */}
      <div className="hidden lg:flex flex-col max-w-xs text-left text-xs bg-white p-6 rounded-3xl border border-border-color shadow-md ml-8 space-y-4">
        <div>
          <h2 className="text-sm font-display font-bold text-primary-navy font-display">ImCRM Console</h2>
          <span className="text-[10px] text-premium-gold uppercase tracking-widest block mt-0.5">Mobile simulator controls</span>
        </div>
        
        <p className="text-text-secondary leading-normal">
          This system models high fidelity real estate SaaS workflow processes perfectly tailored for target mob widths (320px–480px).
        </p>

        <div className="h-[1px] bg-border-color" />

        <div className="space-y-3 font-medium">
          <p className="text-premium-gold font-bold uppercase tracking-wider text-[9px] font-display">Simulated Workspace Actions</p>
          <div className="space-y-2 text-[11px] text-slate-600 leading-normal">
            <p className="flex items-start space-x-1.5">
              <span className="text-premium-gold shrink-0">🔑</span>
              <span><strong>Production Auth:</strong> Session is persistent. Log out via Avatar-dropdown. Log in with one-click using any of the 5 roles. Roles represent verified database values.</span>
            </p>
            <p className="flex items-start space-x-1.5">
              <span className="text-premium-gold shrink-0">👥</span>
              <span><strong>CRM Role Gate:</strong> System features and visibility limits automatically adapt dynamically to Super Admin, Owner, Manager, Sales Executive, or Telecaller permissions.</span>
            </p>
            <p className="flex items-start space-x-1.5">
              <span className="text-premium-gold shrink-0">📊</span>
              <span><strong>Workspace Dashboard:</strong> Perform dials, follow-up completions, site visits bookings, and unified status updates natively directly inside dashboard drawers.</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
