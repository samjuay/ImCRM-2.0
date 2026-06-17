/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useAppStore } from '../lib/store';
import { UnitStatus, UserRole } from '../types';
import { 
  Building, CheckSquare, Clock, Key, Landmark, Lock, MapPin, 
  Plus, ShieldAlert, Sparkles, X, ChevronRight, UserPlus, FileText, CheckCircle2, AlertTriangle, ChevronDown
} from 'lucide-react';
import BottomDrawer from './BottomDrawer';
import EmptyState from './EmptyState';
import SkeletonLoader from './SkeletonLoader';

export default function ProjectsScreen() {
  const { 
    activeUser,
    projects,
    activeProjectDetails,
    fetchProjects,
    fetchProjectDetails,
    blockUnit,
    approveUnitBooking,
    releaseUnitBlock,
    registerUnit,
    activeProjectId,
    setActiveProjectId,
    leads,
    fetchLeads,
    offlineMode
  } = useAppStore();

  const [selectedBlock, setSelectedBlock] = useState('Block A');
  const [selectedConfigTab, setSelectedConfigTab] = useState<'bhk' | 'inventory' | 'approvals'>('inventory');

  // Interactive Selected Unit state
  const [activeUnitId, setActiveUnitId] = useState<string | null>(null);

  // Blocking / Token state inputs
  const [isOpenBlockForm, setIsOpenBlockForm] = useState(false);
  const [selectedLeadId, setSelectedLeadId] = useState('');
  const [blockError, setBlockError] = useState('');

  // Developer quota block input
  const [isOpenQuotaForm, setIsOpenQuotaForm] = useState(false);
  const [quotaReason, setQuotaReason] = useState('');

  useEffect(() => {
    fetchProjects();
    fetchLeads();
  }, [activeUser]);

  useEffect(() => {
    if (activeProjectId) {
      fetchProjectDetails(activeProjectId);
      setSelectedConfigTab('inventory');
    }
  }, [activeProjectId]);

  if (!projects.length) return <SkeletonLoader type="card" />;

  const currentProject = projects.find(p => p.id === activeProjectId);

  // Active user permission controls (Page 15 role visibility checks)
  const isManagerOrOwner = activeUser && [UserRole.TEAM_LEADER, UserRole.COMPANY_ADMIN].includes(activeUser.role);

  // Retrieve inventory units from activeProjectDetails state
  const inventory = activeProjectDetails?.units ?? [];
  const filteredUnits = inventory.filter(u => u.tower === selectedBlock); // we mapped Block A/B to the 'tower' field in local db seed

  // Group by floors
  const floorGrid: Record<number, any[]> = {};
  filteredUnits.forEach(u => {
    if (!floorGrid[u.floor]) {
      floorGrid[u.floor] = [];
    }
    floorGrid[u.floor].push(u);
  });

  // Sort floors descending to render highest floor at top like a real apartment slab structure!
  const sortedFloors = Object.keys(floorGrid)
    .map(Number)
    .sort((a, b) => b - a);

  // Fetch pending booking approval list for Manager (multi-level permissions Page 17)
  const pendingApprovalsInventory = inventory.filter(u => 
    u.status === UnitStatus.BLOCKED
  );

  const getStatusBgColor = (status: string) => {
    switch (status) {
      case UnitStatus.AVAILABLE: return 'bg-emerald-500 text-white';
      case UnitStatus.BLOCKED: return 'bg-amber-500 text-white animate-pulse';
      case UnitStatus.BOOKED: return 'bg-rose-600 text-white';
      case UnitStatus.REGISTERED: return 'bg-indigo-600 text-white';
      default: return 'bg-slate-400 text-white';
    }
  };

  const handleOpenBlockUnitForm = (uId: string) => {
    setActiveUnitId(uId);
    setSelectedLeadId(leads[0]?.id || '');
    setBlockError('');
    setIsOpenBlockForm(true);
  };

  const handleBlockFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeUnitId || !activeProjectId) return;
    setBlockError('');

    if (!selectedLeadId) {
      setBlockError('Selecting a Lead is required to log allocation owner.');
      return;
    }

    const leadObj = leads.find(l => l.id === selectedLeadId);
    const customerName = leadObj ? leadObj.full_name : 'Valued Buyer';

    const ok = await blockUnit(activeProjectId, activeUnitId, {
      customer_name: customerName,
      lead_id: selectedLeadId
    });

    if (ok) {
      setIsOpenBlockForm(false);
      setActiveUnitId(null);
    } else {
      setBlockError('Booking lock block submission failed.');
    }
  };

  const handleQuotaLockSubmit = async () => {
    if (!activeUnitId || !activeProjectId || !quotaReason) return;
    // For developers quota locks we register the unit directly under developer hold
    const ok = await registerUnit(activeProjectId, activeUnitId);
    if (ok) {
      setIsOpenQuotaForm(false);
      setActiveUnitId(null);
    }
  };

  // Convert tentative to final booking
  const handleApproveFinalBooking = async (uId: string) => {
    if (!activeProjectId) return;
    const ok = await approveUnitBooking(activeProjectId, uId);
    if (ok) {
      setActiveUnitId(null);
    }
  };

  const handleUnblockReject = async (uId: string) => {
    if (!activeProjectId) return;
    const ok = await releaseUnitBlock(activeProjectId, uId);
    if (ok) {
      setActiveUnitId(null);
    }
  };

  return (
    <div className="flex flex-col select-none pb-28 text-left space-y-4">
      
      {/* SECTION A: LIST ALL PROJECT PORTFOLIOS */}
      {!activeProjectId ? (
        <div className="space-y-4">
          <div className="rounded-[24px] neu-flat p-5 bg-gradient-to-br from-white to-slate-50 border relative overflow-hidden">
            <div className="space-y-1 relative z-10">
              <p className="text-[10px] uppercase font-bold text-premium-gold tracking-widest font-display">Builder portfolios</p>
              <h2 className="text-base font-display font-bold text-primary-navy">Property Catalogs Inventory</h2>
              <p className="text-xs text-text-secondary pr-4 leading-normal">
                Real-time booking and inventory allocation ledger. Open any project block slab matrix setup.
              </p>
            </div>
            <div className="absolute right-0 bottom-0 text-slate-100 opacity-20 -mr-4 pointer-events-none">
              <Building className="w-32 h-32" />
            </div>
          </div>

          <div className="space-y-4">
            {projects.map((proj) => (
              <div
                key={proj.id}
                onClick={() => setActiveProjectId(proj.id)}
                className="neu-flat p-4 bg-white border border-border-color cursor-pointer flex justify-between items-center transition-all hover:-translate-y-1"
                id={`project-card-${proj.id}`}
              >
                <div className="flex items-center space-x-3 w-4/5">
                  <div className="w-12 h-12 rounded-2xl bg-input-bg border flex items-center justify-center text-premium-gold shadow-inner shrink-0">
                    <Building className="w-6 h-6" />
                  </div>
                  <div className="space-y-0.5">
                    <h3 className="text-xs font-bold text-primary-navy font-display">{proj.name}</h3>
                    <p className="text-[10px] text-text-secondary leading-none">Developer: {proj.builder_name} (RERA Approved)</p>
                    <div className="flex items-center space-x-1 text-[10px] text-slate-500 pt-1">
                      <MapPin className="w-3.5 h-3.5 text-premium-gold" />
                      <span>{proj.location}, {proj.city}</span>
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-text-secondary" />
              </div>
            ))}
          </div>
        </div>
      ) : (

        // SECTION B: ACTIVE PORTFOLIO DETAILS MATRIX LAYOUT
        <div className="space-y-4 animate-fade-in">
          
          {/* Card header */}
          <div className="rounded-[24px] neu-flat p-5 bg-white border flex justify-between items-start">
            <div className="space-y-1">
              <span className="text-[9px] text-premium-gold font-bold uppercase tracking-widest font-display">Real-Time Allocation Slab</span>
              <h2 className="text-lg font-display font-bold text-primary-navy">{currentProject?.name}</h2>
              <p className="text-[11px] text-text-secondary">{currentProject?.location} • Developed by {currentProject?.builder_name}</p>
            </div>
            
            <button
              onClick={() => setActiveProjectId(null)}
              className="px-3 py-1.5 border border-border-color bg-input-bg rounded-xl text-[10px] uppercase font-bold text-primary-navy"
              id="back-to-portfolios"
            >
              Exit Map
            </button>
          </div>

          {/* Sub level segment configurations tabs */}
          <div className="flex bg-white p-1 rounded-2xl border border-border-color shadow-sm">
            <button
              onClick={() => setSelectedConfigTab('inventory')}
              className={`flex-1 py-2 text-center text-xs font-bold uppercase rounded-xl transition-all ${
                selectedConfigTab === 'inventory' ? 'bg-primary-navy text-white shadow' : 'text-text-secondary hover:text-primary-navy'
              }`}
              id="projtab-inventory"
            >
              Interactive Slab
            </button>
            <button
              onClick={() => setSelectedConfigTab('bhk')}
              className={`flex-1 py-1.5 text-center text-xs font-bold uppercase rounded-xl transition-all ${
                selectedConfigTab === 'bhk' ? 'bg-primary-navy text-white shadow' : 'text-text-secondary hover:text-primary-navy'
              }`}
              id="projtab-bhk"
            >
              BHK Pricing
            </button>
            {isManagerOrOwner && (
              <button
                onClick={() => setSelectedConfigTab('approvals')}
                className={`flex-1 py-1.5 text-center text-xs font-bold uppercase rounded-xl transition-all flex items-center justify-center space-x-1 ${
                  selectedConfigTab === 'approvals' ? 'bg-primary-navy text-white shadow' : 'text-text-secondary hover:text-primary-navy'
                }`}
                id="projtab-approvals"
              >
                <span>Approvals</span>
                {pendingApprovalsInventory.length > 0 && (
                  <span className="w-5 h-5 rounded-full bg-danger text-white text-[9px] font-bold flex items-center justify-center animate-bounce shrink-0">
                    {pendingApprovalsInventory.length}
                  </span>
                )}
              </button>
            )}
          </div>

          {/* Tab Contents: Configurations specifications (Page 15 pricing) */}
          {selectedConfigTab === 'bhk' && (
            <div className="space-y-3 rounded-[24px] neu-flat bg-white p-5 border">
              <h3 className="text-xs font-bold text-premium-gold uppercase tracking-wider font-display">Configurations & carpet areas</h3>
              <div className="space-y-3 text-xs">
                <div className="flex justify-between items-center p-3 bg-slate-50 rounded-xl border">
                  <div>
                    <p className="font-bold text-primary-navy">2 BHK Premium Condo</p>
                    <p className="text-[10px] text-text-secondary">Carpet Area: 1,150 Sq.Ft</p>
                  </div>
                  <span className="font-semibold text-primary-navy">Starting ₹85.0 Lakh</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-slate-50 rounded-xl border">
                  <div>
                    <p className="font-bold text-primary-navy">3 BHK Luxury Suite</p>
                    <p className="text-[10px] text-text-secondary">Carpet Area: 1,650 Sq.Ft</p>
                  </div>
                  <span className="font-semibold text-primary-navy">Starting ₹1.35 Cr</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-slate-50 rounded-xl border">
                  <div>
                    <p className="font-bold text-primary-navy">4 BHK Penthouse Tower</p>
                    <p className="text-[10px] text-text-secondary">Carpet Area: 2,750 Sq.Ft</p>
                  </div>
                  <span className="font-semibold text-primary-navy">Starting ₹2.50 Cr</span>
                </div>
              </div>
            </div>
          )}

          {/* Tab Contents: Visual pending approvals dashboard panel (Pages 17-18) */}
          {selectedConfigTab === 'approvals' && (
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-premium-gold uppercase tracking-wider font-display">Booking Approval Center</h3>
              {pendingApprovalsInventory.length === 0 ? (
                <EmptyState title="No Outstanding Approvals" description="All tentative blocking allocations have been synced to ledger." icon={CheckCircle2} />
              ) : (
                pendingApprovalsInventory.map((unit) => {
                  const correlatedLead = leads.find(l => l.id === unit.booking_lead_id);
                  return (
                    <div key={unit.id} className="p-4 bg-white rounded-3xl border border-border-color space-y-3">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="text-xs font-bold text-primary-navy font-display">Unit {unit.unit_number} • {unit.tower}</h4>
                          <p className="text-[10px] text-text-secondary">Floor {unit.floor} • Budget: ₹{unit.total_price.toLocaleString('en-IN')}</p>
                        </div>
                        <span className="text-[9px] uppercase font-bold text-warning bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                          Pending Approval
                        </span>
                      </div>

                      <div className="p-2.5 bg-slate-50 rounded-2xl text-[11px] leading-normal text-text-secondary border">
                        <p>Linked Lead Name: <strong className="text-primary-navy">{correlatedLead?.full_name || 'N/A'}</strong></p>
                        <p>Hold Stamp: Registered on real-time database stack</p>
                      </div>

                      <div className="flex space-x-2 pt-1">
                        <button
                          onClick={() => handleUnblockReject(unit.id)}
                          className="flex-1 py-2 bg-red-50 text-danger border border-red-200 font-bold text-[10px] uppercase rounded-xl active:scale-95 text-center"
                        >
                          Reject & Release
                        </button>
                        
                        <button
                          onClick={() => handleApproveFinalBooking(unit.id)}
                          className="flex-1 py-2 bg-emerald-600 text-white font-bold text-[10px] uppercase rounded-xl active:scale-95 text-center shadow-md"
                        >
                          Approve Final Booking
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* Tab Contents: Floors SLAB inventories (Page 15 floor layout) */}
          {selectedConfigTab === 'inventory' && (
            <div className="space-y-4">
              
              {/* Blocks selector pill keys */}
              <div className="flex space-x-2">
                {['Block A', 'Block B'].map((bl) => (
                  <button
                    key={bl}
                    onClick={() => setSelectedBlock(bl)}
                    className={`px-4 py-2 text-xs font-bold rounded-xl border transition-all ${
                      selectedBlock === bl 
                        ? 'bg-primary-navy text-white border-primary-navy' 
                        : 'bg-white text-text-secondary border-border-color'
                    }`}
                  >
                    {bl}
                  </button>
                ))}
              </div>

              {/* Grid map key legends */}
              <div className="flex flex-wrap gap-2 text-[9px] font-bold uppercase tracking-wider bg-white p-3 rounded-2xl border">
                <div className="flex items-center space-x-1"><span className="w-2.5 h-2.5 bg-emerald-500 rounded-full"/><span>Available</span></div>
                <div className="flex items-center space-x-1"><span className="w-2.5 h-2.5 bg-amber-500 rounded-full"/><span>Blocked (Tentative)</span></div>
                <div className="flex items-center space-x-1"><span className="w-2.5 h-2.5 bg-rose-600 rounded-full"/><span>Booked (Final)</span></div>
                <div className="flex items-center space-x-1"><span className="w-2.5 h-2.5 bg-indigo-600 rounded-full"/><span>Dev Quota</span></div>
              </div>

              {/* Dynamic Slabs grids (descending vertical floor grid as per real building!) */}
              <div className="space-y-4 bg-white p-4 rounded-3xl border shadow-sm">
                {sortedFloors.length === 0 ? (
                  <p className="text-center font-bold text-text-secondary py-4 uppercase">No units registered in current block.</p>
                ) : (
                  sortedFloors.map((flNo) => (
                    <div key={flNo} className="flex items-center space-x-4 border-b border-border-color/45 pb-2 last:border-0 last:pb-0">
                      {/* Floor Indicator label */}
                      <span className="w-10 text-[10px] font-bold text-text-secondary uppercase tracking-tight shrink-0 text-right">
                        Floor {flNo}
                      </span>

                      {/* Flex grid list of flats in this floor slab row */}
                      <div className="flex-1 grid grid-cols-4 gap-2">
                        {floorGrid[flNo].sort((a,b)=>a.unit_number.localeCompare(b.unit_number)).map((unit) => (
                          <button
                            key={unit.id}
                            onClick={() => {
                              setActiveUnitId(unit.id);
                            }}
                            className={`h-11 rounded-xl flex flex-col items-center justify-center font-display focus:outline-none transition-transform hover:scale-105 active:scale-95 text-xs font-bold pt-1 ${getStatusBgColor(unit.status)}`}
                            id={`unit-node-${unit.unit_number}`}
                          >
                            <span>{unit.unit_number.split('-')[1] || unit.unit_number}</span>
                            <span className="text-[7.5px] uppercase font-bold tracking-tight opacity-90 leading-none">{unit.facing || 'East'}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* SECTION C: BOTTOM DRAWER - UNIT CORE OPERATIONS AND SHEET WORKFLOWS */}
      <BottomDrawer
        isOpen={activeUnitId !== null && !isOpenBlockForm && !isOpenQuotaForm}
        onClose={() => setActiveUnitId(null)}
        title={`Unit Management details`}
      >
        {activeUnitId && (
          (() => {
            const unitObj = inventory.find(i => i.id === activeUnitId);
            if (!unitObj) return null;

            const isAvailable = unitObj.status === UnitStatus.AVAILABLE;
            const isTentative = unitObj.status === UnitStatus.BLOCKED;
            const isQuota = unitObj.status === UnitStatus.REGISTERED;
            const isBooked = unitObj.status === UnitStatus.BOOKED;

            return (
              <div className="space-y-4 text-xs text-left pb-12">
                
                {/* Visual spec checklist */}
                <div className="p-4 bg-slate-50 rounded-2xl border space-y-1.5 leading-normal text-text-secondary">
                  <p className="text-xs font-bold text-primary-navy uppercase font-display">Unit specs registry:</p>
                  <p>Block Code: <strong className="text-primary-navy">{unitObj.tower}</strong> • Unit Number: <strong className="text-primary-navy">{unitObj.unit_number}</strong></p>
                  <p>Floor Location: <strong className="text-primary-navy">No. {unitObj.floor}</strong> • Size config: <strong className="text-primary-navy">{unitObj.configuration} ({unitObj.facing || 'East'} facing)</strong></p>
                  <p>Price: <strong className="text-primary-navy text-emerald-600">₹{unitObj.total_price.toLocaleString('en-IN')}</strong></p>
                  <p>Status: <strong className="text-primary-navy uppercase">{unitObj.status}</strong></p>
                </div>

                {/* Submitting blocks according to role visibility Page 17-18 */}
                {isAvailable && (
                  <div className="space-y-2 pt-2">
                    <button
                      onClick={() => handleOpenBlockUnitForm(unitObj.id)}
                      className="w-full h-11 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold uppercase rounded-xl flex items-center justify-center space-x-1.5 shadow"
                      id="block-unit-action-trigger"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Direct Executive Booking Block</span>
                    </button>

                    {isManagerOrOwner && (
                      <button
                        onClick={() => setIsOpenQuotaForm(true)}
                        className="w-full h-11 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold uppercase rounded-xl flex items-center justify-center space-x-1.5 shadow"
                        id="quota-lock-action-trigger"
                      >
                        <Lock className="w-4 h-4" />
                        <span>Lock under Developer Quota</span>
                      </button>
                    )}
                  </div>
                )}

                {isTentative && (
                  <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl space-y-3 leading-normal text-text-secondary">
                    <p className="font-semibold text-amber-800 flex items-center space-x-1.5">
                      <Clock className="w-4 h-4 shrink-0" />
                      <span>Current status: Booked Block Tentatively</span>
                    </p>
                    <div className="text-[11px] space-y-1 bg-white p-3 rounded-xl border border-amber-100">
                      <p>Linked Lead ID: <strong className="text-primary-navy font-mono truncate block">{unitObj.booking_lead_id}</strong></p>
                      <p>Token Paid: <strong className="text-primary-navy text-emerald-600">₹{(unitObj.total_price * 0.05).toLocaleString('en-IN')} (Estimated 5%)</strong></p>
                    </div>

                    {isManagerOrOwner && (
                      <div className="flex space-x-2 pt-1 border-t border-amber-100 mt-2">
                        <button
                          onClick={() => handleUnblockReject(unitObj.id)}
                          className="flex-1 py-2 bg-red-50 text-danger border border-red-200 font-bold text-[10px] uppercase rounded-xl"
                        >
                          Reject block
                        </button>
                        <button
                          onClick={() => handleApproveFinalBooking(unitObj.id)}
                          className="flex-1 py-2 bg-emerald-600 text-white font-bold text-[10px] uppercase rounded-xl shadow-md"
                        >
                          Approve booking
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {isQuota && (
                  <div className="p-4 bg-indigo-50 border border-indigo-200 rounded-xl space-y-3 leading-normal">
                    <p className="font-bold text-indigo-800 flex items-center space-x-1.5">
                      <Lock className="w-4 h-4 shrink-0" />
                      <span>Developer Quota Hold Locked</span>
                    </p>
                    <p className="text-[11px] text-indigo-700 bg-white p-2.5 rounded-xl border border-indigo-100">
                      Standard developer quota blocking hold applied.
                    </p>
                    
                    {isManagerOrOwner && (
                      <button
                        onClick={() => handleUnblockReject(unitObj.id)}
                        className="w-full py-2 bg-indigo-600 text-white font-bold text-[10px] uppercase rounded-xl text-center active:scale-95 shadow-sm"
                      >
                        Release Lock Quota
                      </button>
                    )}
                  </div>
                )}

                {isBooked && (
                  <div className="p-4 bg-red-50 border border-red-200 rounded-3xl space-y-2 text-center text-text-secondary">
                    <AlertTriangle className="w-8 h-8 text-rose-600 mx-auto" />
                    <h4 className="font-semibold text-primary-navy text-xs uppercase tracking-wider">Unit Final Booked</h4>
                    <p className="text-[11px] leading-normal pt-1.5">
                      This unit is allocated in final registry. To edit or cancel registry, please contact the developer&apos;s legal desk.
                    </p>
                  </div>
                )}
              </div>
            );
          })()
        )}
      </BottomDrawer>

      {/* SECTION D: NESTED BLOCK ENTRY FORM SHEET */}
      <BottomDrawer
        isOpen={isOpenBlockForm}
        onClose={() => setIsOpenBlockForm(false)}
        title="Direct Unit Blocking Form"
      >
        <form onSubmit={handleBlockFormSubmit} className="space-y-4 text-xs text-left pb-16">
          {blockError && (
            <p className="p-2.5 bg-red-50 border border-red-200 text-danger rounded-xl text-center">{blockError}</p>
          )}

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-primary-navy uppercase tracking-wider block">Select Beneficiary Lead Record (Required)</label>
            <div className="relative">
              <select
                required
                value={selectedLeadId}
                onChange={(e) => setSelectedLeadId(e.target.value)}
                className="w-full h-11 pl-4 pr-10 border border-border-color bg-input-bg rounded-xl font-bold text-primary-navy appearance-none"
              >
                <option value="">Choose Lead...</option>
                {leads.map(lead => (
                  <option key={lead.id} value={lead.id}>{lead.full_name} ({lead.phone})</option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-3.5 w-4 h-4 text-text-secondary pointer-events-none" />
            </div>
            <p className="text-[10.5px] text-text-secondary mt-1">This will lock the flat, attach it to the Lead profile, and move the Lead to 'Negotiation' status automatically.</p>
          </div>

          <p className="text-[10.5px] text-text-secondary italic">
            Confirms and sends: unit moves to Tentative status and queues inside Manager approvals center.
          </p>

          <button
            type="submit"
            className="w-full h-11 bg-primary-navy text-white text-xs font-bold uppercase tracking-wider rounded-xl shadow active:scale-95 transition-transform"
            id="block-form-submit"
          >
            Request Unit Block Allocation
          </button>
        </form>
      </BottomDrawer>

      {/* SECTION E: DEV QUOTA LOCK FORM SHEET */}
      <BottomDrawer
        isOpen={isOpenQuotaForm}
        onClose={() => setIsOpenQuotaForm(false)}
        title="Quotas lock configuration"
      >
        <div className="space-y-4 text-xs text-left pb-12">
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-primary-navy uppercase">Block Reason / Client Details:</label>
            <textarea
              required
              value={quotaReason}
              onChange={(e) => setQuotaReason(e.target.value)}
              placeholder="e.g. Reserved for directors corporate family quota."
              className="w-full p-3 h-24 neu-inset text-xs rounded-xl bg-input-bg border border-border-color focus:outline-none"
            />
          </div>

          <button
            onClick={quotaReason ? handleQuotaLockSubmit : undefined}
            disabled={!quotaReason}
            className="w-full h-11 bg-indigo-600 text-white text-xs font-bold uppercase rounded-xl flex items-center justify-center shadow active:scale-95 disabled:opacity-50"
            id="quota-lock-submit"
          >
            Confirm Developer Quota Hold
          </button>
        </div>
      </BottomDrawer>
    </div>
  );
}
