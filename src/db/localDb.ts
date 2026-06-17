/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import fs from 'fs';
import path from 'path';
import { 
  Company, User, Lead, LeadStatusUpdate, Followup, SiteVisit, ColdData, Project, InventoryUnit,
  UserRole, LeadStatus, ColdStatus, UnitStatus, SiteVisitStatus, DashboardStats
} from '../types';

const STORE_PATH = path.join(process.cwd(), 'db_store.json');

export interface DatabaseStore {
  companies: Company[];
  users: User[];
  leads: Lead[];
  lead_status_updates: LeadStatusUpdate[];
  followups: Followup[];
  site_visits: SiteVisit[];
  cold_data: ColdData[];
  projects: Project[];
  inventory_units: InventoryUnit[];
}

const DEFAULT_COMPANY_ID = '99999999-9999-9999-9999-999999999999';

// Default Seed Data
const defaultCompanies: Company[] = [
  {
    id: DEFAULT_COMPANY_ID,
    name: 'ImCRM Demo Agency',
    slug: 'imcrm-demo',
    subscription_plan: 'pro',
    is_active: true,
    created_at: new Date('2026-06-01T00:00:00Z').toISOString(),
    updated_at: new Date('2026-06-01T00:00:00Z').toISOString(),
  }
];

const defaultUsers: User[] = [
  {
    id: '11111111-1111-1111-1111-111111111111',
    company_id: DEFAULT_COMPANY_ID,
    full_name: 'Sam Owner',
    phone: '+91 99999 88888',
    email: 'owner@imcrm.co',
    role: UserRole.COMPANY_ADMIN,
    is_active: true,
    avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=250&auto=format&fit=crop',
    password: 'password',
    created_at: new Date('2026-06-01T00:00:00Z').toISOString(),
    updated_at: new Date('2026-06-01T00:00:00Z').toISOString(),
  },
  {
    id: '22222222-2222-2222-2222-222222222222',
    company_id: DEFAULT_COMPANY_ID,
    full_name: 'Jane Leader',
    phone: '+91 99999 77777',
    email: 'manager@imcrm.co',
    role: UserRole.TEAM_LEADER,
    manager_id: '11111111-1111-1111-1111-111111111111',
    is_active: true,
    avatar_url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=250&auto=format&fit=crop',
    password: 'password',
    created_at: new Date('2026-06-02T00:00:00Z').toISOString(),
    updated_at: new Date('2026-06-02T00:00:00Z').toISOString(),
  },
  {
    id: '33333333-3333-3333-3333-333333333333',
    company_id: DEFAULT_COMPANY_ID,
    full_name: 'John Sales',
    phone: '+91 99999 66666',
    email: 'sales@imcrm.co',
    role: UserRole.SALES_EXECUTIVE,
    manager_id: '22222222-2222-2222-2222-222222222222',
    is_active: true,
    avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=250&auto=format&fit=crop',
    password: 'password',
    created_at: new Date('2026-06-03T00:00:00Z').toISOString(),
    updated_at: new Date('2026-06-03T00:00:00Z').toISOString(),
  }
];

// Seed raw companies references
defaultCompanies[0].owner_user_id = '11111111-1111-1111-1111-111111111111';

const defaultProjects: Project[] = [
  {
    id: '10000000-1000-1000-1000-100000000000',
    company_id: DEFAULT_COMPANY_ID,
    name: 'Aura Heights',
    builder_name: 'Luxe Builders Group',
    rera_number: 'PRM/MUM/RERA/1234455',
    city: 'Mumbai',
    location: 'Andheri West, Mumbai',
    description: 'Premium Ultra-Luxury high rise towers featuring spacious layout and 40+ dynamic lifestyle amenities.',
    amenities: ['Swimming Pool', 'Gymnasium', 'Clubhouse', 'Yoga Lawn', 'Children Play Area', 'Mini Theater'],
    possession_date: '2028-12-31',
    status: 'active',
    created_at: new Date('2026-06-01T00:00:00Z').toISOString(),
  },
  {
    id: '20000000-2000-2000-2000-200000000000',
    company_id: DEFAULT_COMPANY_ID,
    name: 'Golden Valley Estates',
    builder_name: 'Greenfield Developers',
    rera_number: 'PRM/BLR/RERA/998811',
    city: 'Bangalore',
    location: 'Whitefield, Bangalore',
    description: 'Scenic row villas and low rise smart homes nestled with spacious backyards and beautiful green belts.',
    amenities: ['Tennis Courts', 'Organic Farm Garden', 'Spiritual Pavillon', 'Swimming Pool', 'Spa & Salon'],
    possession_date: '2027-06-30',
    status: 'active',
    created_at: new Date('2026-06-02T00:00:00Z').toISOString(),
  }
];

const defaultInventoryUnits: InventoryUnit[] = [
  {
    id: '01000000-0000-0000-0000-000000000001',
    project_id: '10000000-1000-1000-1000-100000000000',
    company_id: DEFAULT_COMPANY_ID,
    unit_number: 'A-101',
    tower: 'Tower A',
    floor: 1,
    configuration: '1BHK',
    carpet_area_sqft: 450,
    buildup_area_sqft: 520,
    facing: 'East',
    base_price_per_sqft: 15000,
    plc_charges: 50000,
    parking_charges: 300000,
    other_charges: 150000,
    total_price: (15000 * 520) + 50000 + 300000 + 150000, // 7.8M + 500k = 8.35M
    status: UnitStatus.AVAILABLE,
  },
  {
    id: '01000000-0000-0000-0000-000000000002',
    project_id: '10000000-1000-1000-1000-100000000000',
    company_id: DEFAULT_COMPANY_ID,
    unit_number: 'A-102',
    tower: 'Tower A',
    floor: 1,
    configuration: '2BHK',
    carpet_area_sqft: 750,
    buildup_area_sqft: 880,
    facing: 'West',
    base_price_per_sqft: 15000,
    plc_charges: 0,
    parking_charges: 300000,
    other_charges: 180000,
    total_price: (15000 * 880) + 0 + 300000 + 180000,
    status: UnitStatus.AVAILABLE,
  },
  {
    id: '01000000-0000-0000-0000-000000000003',
    project_id: '10000000-1000-1000-1000-100000000000',
    company_id: DEFAULT_COMPANY_ID,
    unit_number: 'A-201',
    tower: 'Tower A',
    floor: 2,
    configuration: '2BHK',
    carpet_area_sqft: 750,
    buildup_area_sqft: 880,
    facing: 'North',
    base_price_per_sqft: 15500,
    plc_charges: 75000,
    parking_charges: 300000,
    other_charges: 180000,
    total_price: (15500 * 880) + 75000 + 300000 + 180000,
    status: UnitStatus.BLOCKED,
    blocked_by: '33333333-3333-3333-3333-333333333333',
    blocked_at: new Date().toISOString(),
  },
  {
    id: '01000000-0000-0000-0000-000000000004',
    project_id: '10000000-1000-1000-1000-100000000000',
    company_id: DEFAULT_COMPANY_ID,
    unit_number: 'A-301',
    tower: 'Tower A',
    floor: 3,
    configuration: '3BHK',
    carpet_area_sqft: 1100,
    buildup_area_sqft: 1300,
    facing: 'East',
    base_price_per_sqft: 16000,
    plc_charges: 120000,
    parking_charges: 300000,
    other_charges: 220000,
    total_price: (16000 * 1300) + 120000 + 300000 + 220000,
    status: UnitStatus.BOOKED,
    booking_lead_id: 'e1000000-0000-0000-0000-000000000001',
  },
  {
    id: '02000000-0000-0000-0000-000000000001',
    project_id: '20000000-2000-2000-2000-200000000000',
    company_id: DEFAULT_COMPANY_ID,
    unit_number: 'V-01',
    tower: 'Villa Block 1',
    floor: 1,
    configuration: '3BHK',
    carpet_area_sqft: 1800,
    buildup_area_sqft: 2100,
    facing: 'East',
    base_price_per_sqft: 12000,
    plc_charges: 250000,
    parking_charges: 400000,
    other_charges: 300000,
    total_price: (12000 * 2100) + 250000 + 400000 + 300000,
    status: UnitStatus.AVAILABLE,
  },
  {
    id: '02000000-0000-0000-0000-000000000002',
    project_id: '20000000-2000-2000-2000-200000000000',
    company_id: DEFAULT_COMPANY_ID,
    unit_number: 'V-02',
    tower: 'Villa Block 1',
    floor: 1,
    configuration: '3BHK',
    carpet_area_sqft: 1800,
    buildup_area_sqft: 2100,
    facing: 'West',
    base_price_per_sqft: 12000,
    plc_charges: 150000,
    parking_charges: 400000,
    other_charges: 300000,
    total_price: (12000 * 2100) + 150000 + 400000 + 300000,
    status: UnitStatus.AVAILABLE,
  }
];

const defaultLeads: Lead[] = [
  {
    id: 'e1000000-0000-0000-0000-000000000001',
    company_id: DEFAULT_COMPANY_ID,
    full_name: 'Anil Ambani',
    phone: '9820098200',
    alternate_phone: '9820011223',
    email: 'anil@reliance.co',
    city: 'Mumbai',
    location: 'Altamount Road',
    source: 'social media',
    project_interests: ['10000000-1000-1000-1000-100000000000'],
    budget_min: 15000000,
    budget_max: 25000000,
    bedroom_preference: '3BHK',
    status: LeadStatus.BOOKING_DONE,
    assigned_to: '33333333-3333-3333-3333-333333333333',
    booking_amount: 1000000,
    booking_date: new Date().toISOString().split('T')[0],
    created_by: '33333333-3333-3333-3333-333333333333',
    created_at: new Date('2026-06-10T10:00:00Z').toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 'e1000000-0000-0000-0000-000000000002',
    company_id: DEFAULT_COMPANY_ID,
    full_name: 'Rohit Sharma',
    phone: '98888 77777',
    email: 'rohit@hitman.com',
    city: 'Mumbai',
    location: 'Worli',
    source: 'referral',
    project_interests: ['10000000-1000-1000-1000-100000000000'],
    budget_min: 20000000,
    budget_max: 30000000,
    bedroom_preference: '3BHK',
    status: LeadStatus.FOLLOWUP_SCHEDULED,
    assigned_to: '33333333-3333-3333-3333-333333333333',
    created_by: '22222222-2222-2222-2222-222222222222',
    created_at: new Date('2026-06-12T11:00:00Z').toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 'e1000000-0000-0000-0000-000000000003',
    company_id: DEFAULT_COMPANY_ID,
    full_name: 'Pooja Hegde',
    phone: '91111 22222',
    email: 'pooja@bollywood.in',
    city: 'Mumbai',
    location: 'Bandra',
    source: 'portal',
    project_interests: ['10000000-1000-1000-1000-100000000000'],
    bedroom_preference: '2BHK',
    status: LeadStatus.CONNECTED,
    assigned_to: '33333333-3333-3333-3333-333333333333',
    created_by: '33333333-3333-3333-3333-333333333333',
    created_at: new Date('2026-06-14T14:30:00Z').toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 'e1000000-0000-0000-0000-000000000004',
    company_id: DEFAULT_COMPANY_ID,
    full_name: 'Aditya Birla',
    phone: '99001 99002',
    email: 'aditya@adityabirla.com',
    city: 'Bangalore',
    location: 'Indiranagar',
    source: 'walk-in',
    project_interests: ['20000000-2000-2000-2000-200000000000'],
    budget_min: 30000000,
    budget_max: 50000000,
    bedroom_preference: 'Penthouse',
    status: LeadStatus.SITE_VISIT_SCHEDULED,
    assigned_to: '33333333-3333-3333-3333-333333333333',
    created_by: '11111111-1111-1111-1111-111111111111',
    created_at: new Date('2026-06-15T09:00:00Z').toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 'e1000000-0000-0000-0000-000000000005',
    company_id: DEFAULT_COMPANY_ID,
    full_name: 'Vikram Sarabhai',
    phone: '98432 10984',
    email: 'vikram@isro.gov.in',
    city: 'Bangalore',
    location: 'Whitefield',
    source: 'builder website',
    project_interests: ['20000000-2000-2000-2000-200000000000'],
    bedroom_preference: '3BHK',
    status: LeadStatus.NEW,
    assigned_to: '33333333-3333-3333-3333-333333333333',
    created_by: '22222222-2222-2222-2222-222222222222',
    created_at: new Date('2026-06-16T12:00:00Z').toISOString(),
    updated_at: new Date().toISOString()
  }
];

const defaultLeadStatusUpdates: LeadStatusUpdate[] = [
  {
    id: 's1000000-0000-0000-0000-000000000001',
    lead_id: 'e1000000-0000-0000-0000-000000000001',
    company_id: DEFAULT_COMPANY_ID,
    user_id: '33333333-3333-3333-3333-333333333333',
    previous_status: 'New',
    new_status: 'Connected',
    notes: 'Initial pitch call. Client highly interested.',
    created_at: new Date('2026-06-10T11:00:00Z').toISOString()
  },
  {
    id: 's1000000-0000-0000-0000-000000000002',
    lead_id: 'e1000000-0000-0000-0000-000000000001',
    company_id: DEFAULT_COMPANY_ID,
    user_id: '33333333-3333-3333-3333-333333333333',
    previous_status: 'Connected',
    new_status: 'Booking Done',
    notes: 'Paid token of 1,000,000 for unit A-301. Booking confirmed.',
    created_at: new Date('2026-06-16T14:00:00Z').toISOString()
  },
  {
    id: 's1000000-0000-0000-0000-000000000003',
    lead_id: 'e1000000-0000-0000-0000-000000000003',
    company_id: DEFAULT_COMPANY_ID,
    user_id: '33333333-3333-3333-3333-333333333333',
    previous_status: 'New',
    new_status: 'Connected',
    notes: 'Spoke over phone. Needs 2BHK in Andheri. Standard budget.',
    created_at: new Date('2026-06-14T15:00:00Z').toISOString()
  }
];

// Create active followups (some due today, some upcoming, some overdue, some completed)
const defaultFollowups: Followup[] = [
  {
    id: 'f1000000-0000-0000-0000-000000000001',
    lead_id: 'e1000000-0000-0000-0000-000000000002',
    company_id: DEFAULT_COMPANY_ID,
    user_id: '33333333-3333-3333-3333-333333333333',
    scheduled_at: new Date(new Date().setHours(10, 0, 0, 0)).toISOString(), // Today at 10 AM (Due Today)
    type: 'Call',
    notes: 'Discuss payment schedule and send latest project PDF brochure.',
    completed: false,
    created_at: new Date('2026-06-12T11:30:00Z').toISOString()
  },
  {
    id: 'f1000000-0000-0000-0000-000000000003',
    lead_id: 'e1000000-0000-0000-0000-000000000003',
    company_id: DEFAULT_COMPANY_ID,
    user_id: '33333333-3333-3333-3333-333333333333',
    scheduled_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // Yesterday (Overdue)
    type: 'WhatsApp',
    notes: 'Share layout sketches and RERA registration links on WhatsApp.',
    completed: false,
    created_at: new Date('2026-06-14T15:10:00Z').toISOString()
  },
  {
    id: 'f1000000-0000-0000-0000-000000000004',
    lead_id: 'e1000000-0000-0000-0000-000000000004',
    company_id: DEFAULT_COMPANY_ID,
    user_id: '33333333-3333-3333-3333-333333333333',
    scheduled_at: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 Days later (Upcoming)
    type: 'In-Person',
    notes: 'Confirm visitors count and transport arrangements before visit.',
    completed: false,
    created_at: new Date('2026-06-15T09:30:00Z').toISOString()
  }
];

const defaultSiteVisits: SiteVisit[] = [
  {
    id: 'v1000000-0000-0000-0000-000000000001',
    lead_id: 'e1000000-0000-0000-0000-000000000004',
    project_id: '10000000-1000-1000-1000-100000000000',
    company_id: DEFAULT_COMPANY_ID,
    user_id: '33333333-3333-3333-3333-333333333333',
    scheduled_date: new Date().toISOString().split('T')[0], // Today (Site Visit Today)
    scheduled_time: '11:00',
    visitors_count: 3,
    transport_arranged: true,
    status: SiteVisitStatus.CONFIRMED,
    created_at: new Date('2026-06-15T10:00:00Z').toISOString()
  },
  {
    id: 'v1000000-0000-0000-0000-000000000002',
    lead_id: 'e1000000-0000-0000-0000-000000000002',
    project_id: '10000000-1000-1000-1000-100000000000',
    company_id: DEFAULT_COMPANY_ID,
    user_id: '33333333-3333-3333-3333-333333333333',
    scheduled_date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 2 days later (Upcoming Visit)
    scheduled_time: '15:30',
    visitors_count: 2,
    transport_arranged: false,
    status: SiteVisitStatus.SCHEDULED,
    created_at: new Date('2026-06-15T14:00:00Z').toISOString()
  }
];

const defaultColdData: ColdData[] = [
  {
    id: 'c1000000-0000-0000-0000-000000000001',
    company_id: DEFAULT_COMPANY_ID,
    full_name: 'Sachin Tendulkar',
    phone: '99999 11111',
    alternate_phone: '99999 22222',
    city: 'Mumbai',
    location: 'Bandra Reclamation',
    source: 'MagicBricks Bulk Upload',
    notes: 'HNIs searching for villas or spacious estates in and around Whitefield or Mumbai.',
    status: ColdStatus.NEW,
    assigned_to: '33333333-3333-3333-3333-333333333333',
    created_by: '22222222-2222-2222-2222-222222222222',
    created_at: new Date('2026-06-15T12:00:00Z').toISOString(),
    updated_at: new Date('2026-06-15T12:00:00Z').toISOString()
  },
  {
    id: 'c1000000-0000-0000-0000-000000000002',
    company_id: DEFAULT_COMPANY_ID,
    full_name: 'Sundar Pichai',
    phone: '98765 43210',
    city: 'Chennai',
    location: 'Adyar',
    source: 'Facebook Ads CSV',
    notes: 'Ex-pat searching for retirement smart homes.',
    status: ColdStatus.ATTEMPTED,
    assigned_to: '33333333-3333-3333-3333-333333333333',
    created_by: '22222222-2222-2222-2222-222222222222',
    created_at: new Date('2026-06-16T10:00:00Z').toISOString(),
    updated_at: new Date('2026-06-16T10:00:00Z').toISOString()
  },
  {
    id: 'c1000000-0000-0000-0000-000000000003',
    company_id: DEFAULT_COMPANY_ID,
    full_name: 'Dinesh Karthik',
    phone: '98402 98402',
    city: 'Chennai',
    source: 'Housing.com Scraping',
    notes: 'Interested in Golden Valley Estates.',
    status: ColdStatus.CONNECTED,
    assigned_to: '33333333-3333-3333-3333-333333333333',
    created_by: '33333333-3333-3333-3333-333333333333',
    created_at: new Date('2026-06-16T11:00:00Z').toISOString(),
    updated_at: new Date('2026-06-16T11:00:00Z').toISOString()
  }
];

export class LocalDb {
  private data: DatabaseStore;

  constructor() {
    this.data = this.load();
  }

  private load(): DatabaseStore {
    try {
      if (fs.existsSync(STORE_PATH)) {
        const raw = fs.readFileSync(STORE_PATH, 'utf-8');
        const parsed = JSON.parse(raw);
        // Clean types & ensure all keys exist
        return {
          companies: parsed.companies || defaultCompanies,
          users: parsed.users || defaultUsers,
          leads: parsed.leads || defaultLeads,
          lead_status_updates: parsed.lead_status_updates || defaultLeadStatusUpdates,
          followups: parsed.followups || defaultFollowups,
          site_visits: parsed.site_visits || defaultSiteVisits,
          cold_data: parsed.cold_data || defaultColdData,
          projects: parsed.projects || defaultProjects,
          inventory_units: parsed.inventory_units || defaultInventoryUnits
        };
      }
    } catch (e) {
      console.error("Failed to load local database from", STORE_PATH, e);
    }

    const initial = {
      companies: defaultCompanies,
      users: defaultUsers,
      leads: defaultLeads,
      lead_status_updates: defaultLeadStatusUpdates,
      followups: defaultFollowups,
      site_visits: defaultSiteVisits,
      cold_data: defaultColdData,
      projects: defaultProjects,
      inventory_units: defaultInventoryUnits
    };
    this.saveData(initial);
    return initial;
  }

  private saveData(store: DatabaseStore) {
    try {
      fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2), 'utf-8');
    } catch (e) {
      console.error("Failed to save local database to", STORE_PATH, e);
    }
  }

  public getStore(): DatabaseStore {
    return this.data;
  }

  public save() {
    this.saveData(this.data);
  }

  // Dashboard count helpers (smart cards)
  public getDashboardStats(userId: string, role: string, companyId: string): DashboardStats {
    const todayStr = new Date().toISOString().split('T')[0];
    const userLeads = this.getLeadsForUser(userId, role, companyId);
    const leadIds = userLeads.map(l => l.id);

    // Active leads with no scheduled uncompleted follow-up, and status != closed/rejected/lost/invalid
    // Wait, let's align exactly with COUNT source in PRD: leads WHERE next_followup IS NULL AND status != closed (or booking done / not interested / lost / invalid)
    const activeLeadIds = userLeads
      .filter(l => l.status !== LeadStatus.BOOKING_DONE && l.status !== LeadStatus.NOT_INTERESTED && l.status !== LeadStatus.LOST && l.status !== LeadStatus.INVALID)
      .map(l => l.id);

    // Find leads with pending followups
    const pendingFollowupsLeadIds = new Set(
      this.data.followups
        .filter(f => f.company_id === companyId && !f.completed)
        .map(f => f.lead_id)
    );

    const leadsWithoutFollowupCount = activeLeadIds.filter(id => !pendingFollowupsLeadIds.has(id)).length;

    // Followups scheduled for today (completed = false)
    const followupsDueTodayCount = this.data.followups.filter(f => {
      if (f.company_id !== companyId || f.completed) return false;
      if (role !== UserRole.COMPANY_ADMIN) {
        if (role === UserRole.TEAM_LEADER) {
          // Team Leader sees team's if applicable, otherwise filter by assigned leads
          return leadIds.includes(f.lead_id);
        } else {
          return f.user_id === userId;
        }
      }
      return true;
    }).filter(f => f.scheduled_at.split('T')[0] === todayStr).length;

    // Overdue followups: completed = false AND scheduled_at < TODAY
    const overdueFollowupsCount = this.data.followups.filter(f => {
      if (f.company_id !== companyId || f.completed) return false;
      if (role !== UserRole.COMPANY_ADMIN) {
        if (role === UserRole.TEAM_LEADER) {
          return leadIds.includes(f.lead_id);
        } else {
          return f.user_id === userId;
        }
      }
      return true;
    }).filter(f => {
      const isBeforeToday = f.scheduled_at.split('T')[0] < todayStr;
      return isBeforeToday;
    }).length;

    // Upcoming followups BETWEEN NOW+1 and NOW+7
    const oneDayInMs = 24 * 60 * 60 * 1000;
    const tomorrowStr = new Date(Date.now() + oneDayInMs).toISOString().split('T')[0];
    const sevenDaysLaterStr = new Date(Date.now() + 7 * oneDayInMs).toISOString().split('T')[0];

    const upcomingFollowupsCount = this.data.followups.filter(f => {
      if (f.company_id !== companyId || f.completed) return false;
      if (role !== UserRole.COMPANY_ADMIN) {
        if (role === UserRole.TEAM_LEADER) {
          return leadIds.includes(f.lead_id);
        } else {
          return f.user_id === userId;
        }
      }
      return true;
    }).filter(f => {
      const fDateStr = f.scheduled_at.split('T')[0];
      return fDateStr >= tomorrowStr && fDateStr <= sevenDaysLaterStr;
    }).length;

    // Site Visits Scheduled Today (status != cancelled)
    const siteVisitsTodayCount = this.data.site_visits.filter(sv => {
      if (sv.company_id !== companyId || sv.status === SiteVisitStatus.CANCELLED) return false;
      if (role !== UserRole.COMPANY_ADMIN) {
        if (role === UserRole.TEAM_LEADER) {
          return leadIds.includes(sv.lead_id);
        } else {
          return sv.user_id === userId;
        }
      }
      return true;
    }).filter(sv => sv.scheduled_date === todayStr).length;

    // Upcoming Site Visits: in next 7 days (including tomorrow)
    const upcomingSiteVisitsCount = this.data.site_visits.filter(sv => {
      if (sv.company_id !== companyId || sv.status === SiteVisitStatus.CANCELLED) return false;
      if (role !== UserRole.COMPANY_ADMIN) {
        if (role === UserRole.TEAM_LEADER) {
          return leadIds.includes(sv.lead_id);
        } else {
          return sv.user_id === userId;
        }
      }
      return true;
    }).filter(sv => {
      return sv.scheduled_date >= tomorrowStr && sv.scheduled_date <= sevenDaysLaterStr;
    }).length;

    return {
      leadsWithoutFollowup: leadsWithoutFollowupCount,
      followupsDueToday: followupsDueTodayCount,
      overdueFollowups: overdueFollowupsCount,
      upcomingFollowups: upcomingFollowupsCount,
      siteVisitsToday: siteVisitsTodayCount,
      upcomingSiteVisits: upcomingSiteVisitsCount,
    };
  }

  // Leads scoping based on Permissions Matrix (Page 24)
  public getLeadsForUser(userId: string, role: string, companyId: string): Lead[] {
    const list = this.data.leads.filter(l => l.company_id === companyId);
    if (role === UserRole.COMPANY_ADMIN) {
      return list;
    }
    if (role === UserRole.TEAM_LEADER) {
      // Sees team. All team members reporting to manager, + own
      const teamUserIds = this.data.users
        .filter(u => u.manager_id === userId || u.id === userId)
        .map(u => u.id);
      return list.filter(l => teamUserIds.includes(l.assigned_to) || l.assigned_to === userId);
    }
    // Sales Executive see assigned to own only
    return list.filter(l => l.assigned_to === userId);
  }

  // Cold Data scoping based on Permissions Matrix (Page 24)
  public getColdDataForUser(userId: string, role: string, companyId: string): ColdData[] {
    const list = this.data.cold_data.filter(c => c.company_id === companyId);
    if (role === UserRole.COMPANY_ADMIN) {
      return list;
    }
    if (role === UserRole.TEAM_LEADER) {
      const teamUserIds = this.data.users
        .filter(u => u.manager_id === userId || u.id === userId)
        .map(u => u.id);
      return list.filter(c => teamUserIds.includes(c.assigned_to) || c.assigned_to === userId);
    }
    // Sales Exec see assigned to own only
    return list.filter(c => c.assigned_to === userId);
  }

  // Analytical Reports Calculations (Page 17)
  public generateReports(user_id: string, dateRange: { start: string, end: string }, companyId: string, filterUserId?: string, filterProjectId?: string) {
    const startStr = dateRange.start;
    const endStr = dateRange.end;

    // Filter updates
    let updates = this.data.lead_status_updates.filter(u => {
      const datePart = u.created_at.split('T')[0];
      const matchComp = u.company_id === companyId;
      const matchRange = datePart >= startStr && datePart <= endStr;
      const matchUser = filterUserId ? u.user_id === filterUserId : true;
      return matchComp && matchRange && matchUser;
    });

    // Filter followups
    let sortedFollowups = this.data.followups.filter(f => {
      const datePart = f.scheduled_at.split('T')[0];
      const matchComp = f.company_id === companyId;
      const matchRange = datePart >= startStr && datePart <= endStr;
      const matchUser = filterUserId ? f.user_id === filterUserId : true;
      return matchComp && matchRange && matchUser;
    });

    // Filter site visits
    let visits = this.data.site_visits.filter(v => {
      const matchComp = v.company_id === companyId;
      const matchRange = v.scheduled_date >= startStr && v.scheduled_date <= endStr;
      const matchUser = filterUserId ? v.user_id === filterUserId : true;
      const matchProj = filterProjectId ? v.project_id === filterProjectId : true;
      return matchComp && matchRange && matchUser && matchProj;
    });

    // Project filters on leads
    let targetLeads = this.data.leads.filter(l => {
      const matchComp = l.company_id === companyId;
      const matchUser = filterUserId ? l.assigned_to === filterUserId : true;
      const matchProj = filterProjectId ? l.project_interests.includes(filterProjectId) : true;
      return matchComp && matchUser && matchProj;
    });

    // Formula counts
    const totalCalls = updates.filter(u => {
      const s = u.new_status.toLowerCase();
      return s.includes('attempted') || s.includes('connected');
    }).length;

    const followupsCompleted = sortedFollowups.filter(f => f.completed).length;

    const siteVisitsPlanned = visits.length;
    const siteVisitsCompleted = visits.filter(v => v.status === SiteVisitStatus.VISITED).length;

    const interestedLeads = updates.filter(u => u.new_status === LeadStatus.INTERESTED).length;
    const notInterestedLeads = updates.filter(u => u.new_status === LeadStatus.NOT_INTERESTED).length;

    const hotLeads = updates.filter(u => {
      return u.new_status === LeadStatus.NEGOTIATION || u.new_status === LeadStatus.SITE_VISIT_DONE;
    }).length;

    const bookings = updates.filter(u => u.new_status === LeadStatus.BOOKING_DONE).length;

    // Revenue Generated (SUM of booking_amount for bookings matching timeline)
    const bookingUpdatesLeads = updates.filter(u => u.new_status === LeadStatus.BOOKING_DONE).map(u => u.lead_id);
    const revenueGenerated = targetLeads
      .filter(l => bookingUpdatesLeads.includes(l.id) && l.booking_amount)
      .reduce((sum, l) => sum + (l.booking_amount || 0), 0);

    // Followup efficiency: completed / total scheduled * 100
    const followupsScheduledCount = sortedFollowups.length;
    const followupEfficiency = followupsScheduledCount > 0 
      ? Math.round((followupsCompleted / followupsScheduledCount) * 100) 
      : 100;

    // Site visit efficiency: completed / planned * 100
    const siteVisitEfficiency = siteVisitsPlanned > 0 
      ? Math.round((siteVisitsCompleted / siteVisitsPlanned) * 100) 
      : 100;

    // 2. Team leaderboard (Manager / Owner View)
    const usersInCompany = this.data.users.filter(u => u.company_id === companyId);
    const teamReport = usersInCompany.map(u => {
      // User leads
      const uLeads = targetLeads.filter(l => l.assigned_to === u.id);
      
      // User updates
      const uUpdates = this.data.lead_status_updates.filter(upd => upd.user_id === u.id && upd.created_at.split('T')[0] >= startStr && upd.created_at.split('T')[0] <= endStr);
      const uCalls = uUpdates.filter(upd => upd.new_status.toLowerCase().includes('attempted') || upd.new_status.toLowerCase().includes('connected')).length;
      
      const uBookingsCount = uUpdates.filter(upd => upd.new_status === LeadStatus.BOOKING_DONE).length;
      const uInterested = uUpdates.filter(upd => upd.new_status === LeadStatus.INTERESTED).length;

      const uRevenue = uLeads
        .filter(l => uUpdates.some(upd => upd.lead_id === l.id && upd.new_status === LeadStatus.BOOKING_DONE))
        .reduce((sum, l) => sum + (l.booking_amount || 0), 0);

      const conversionRatio = uLeads.length > 0 
        ? Math.round((uBookingsCount / uLeads.length) * 100) 
        : 0;

      return {
        userId: u.id,
        fullName: u.full_name,
        role: u.role,
        avatarUrl: u.avatar_url,
        totalCalls: uCalls,
        bookingsCount: uBookingsCount,
        interestedCount: uInterested,
        revenue: uRevenue,
        conversionRatio,
      };
    });

    // Sort: Sorted by bookings desc, then interested leads
    teamReport.sort((a, b) => b.bookingsCount - a.bookingsCount || b.interestedCount - a.interestedCount);

    const totalTeamRevenue = teamReport.reduce((sum, r) => sum + r.revenue, 0);

    const teamReportWithContrib = teamReport.map(item => ({
      ...item,
      revenueContribution: totalTeamRevenue > 0 
        ? Math.round((item.revenue / totalTeamRevenue) * 100) 
        : 0
    }));

    return {
      summary: {
        totalCalls,
        followupsDone: followupsCompleted,
        followupsScheduled: followupsScheduledCount,
        siteVisitsPlanned,
        siteVisitsCompleted,
        interestedLeads,
        notInterestedLeads,
        hotLeads,
        bookings,
        revenueGenerated,
        followupEfficiency,
        siteVisitEfficiency,
      },
      teamLeaderboard: teamReportWithContrib,
    };
  }
}

export const dbInstance = new LocalDb();
