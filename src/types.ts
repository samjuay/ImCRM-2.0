/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum UserRole {
  SUPER_ADMIN = 'super_admin',
  COMPANY_ADMIN = 'company_owner',
  TEAM_LEADER = 'manager',
  SALES_EXECUTIVE = 'sales_executive'
}

export enum LeadStatus {
  NEW = 'New',
  ATTEMPTED = 'Attempted',
  CONNECTED = 'Connected',
  FOLLOWUP_SCHEDULED = 'Followup Scheduled',
  INTERESTED = 'Interested',
  SITE_VISIT_SCHEDULED = 'Site Visit Scheduled',
  SITE_VISIT_DONE = 'Site Visit Done',
  NEGOTIATION = 'Negotiation',
  BOOKING_DONE = 'Booking Done',
  NOT_INTERESTED = 'Not Interested',
  LOST = 'Lost',
  INVALID = 'Invalid'
}

export enum ColdStatus {
  NEW = 'New',
  ATTEMPTED = 'Attempted',
  CONNECTED = 'Connected',
  FOLLOWUP_REQUIRED = 'Followup Required',
  INTERESTED = 'Interested',
  NOT_INTERESTED = 'Not Interested',
  WRONG_NUMBER = 'Wrong Number',
  DUPLICATE = 'Duplicate',
  CONVERTED_TO_LEAD = 'Converted To Lead'
}

export enum UnitStatus {
  AVAILABLE = 'available',
  BLOCKED = 'blocked',
  BOOKED = 'booked',
  REGISTERED = 'registered',
  CANCELLED = 'cancelled'
}

export enum SiteVisitStatus {
  SCHEDULED = 'scheduled',
  CONFIRMED = 'confirmed',
  VISITED = 'visited',
  CANCELLED = 'cancelled'
}

export interface Company {
  id: string;
  name: string;
  slug: string;
  owner_user_id?: string;
  subscription_plan: string; // 'free' | 'starter' | 'pro' | 'enterprise'
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface User {
  id: string;
  company_id: string;
  full_name: string;
  phone: string;
  email: string;
  role: UserRole;
  manager_id?: string;
  is_active: boolean;
  avatar_url?: string;
  password?: string;
  created_at: string;
  updated_at: string;
}

export interface Lead {
  id: string;
  company_id: string;
  full_name: string;
  phone: string;
  alternate_phone?: string;
  email?: string;
  city?: string;
  location?: string;
  source: string; // "builder website" | "referral" | "cold call" | "portal" | "social media" | "walk-in" | "other"
  project_interests: string[]; // List of project IDs
  budget_min?: number;
  budget_max?: number;
  bedroom_preference?: string; // e.g. "1BHK", "2BHK", "3BHK"
  status: LeadStatus;
  assigned_to: string; // User ID
  booking_amount?: number;
  booking_date?: string;
  converted_from_cold_id?: string;
  created_by: string; // User ID
  created_at: string;
  updated_at: string;
}

export interface LeadStatusUpdate {
  id: string;
  lead_id: string;
  company_id: string;
  user_id: string;
  previous_status: LeadStatus | string;
  new_status: LeadStatus | string;
  notes?: string;
  created_at: string;
}

export interface Followup {
  id: string;
  lead_id: string;
  company_id: string;
  user_id: string;
  scheduled_at: string; // TIMESTAMPTZ
  type: 'Call' | 'WhatsApp' | 'In-Person';
  notes?: string; // agenda
  completed: boolean;
  completed_at?: string;
  outcome_notes?: string;
  created_at: string;
}

export interface SiteVisit {
  id: string;
  lead_id: string;
  project_id: string;
  company_id: string;
  user_id: string;
  scheduled_date: string; // YYYY-MM-DD
  scheduled_time: string; // HH:MM
  visitors_count: number;
  transport_arranged: boolean;
  status: SiteVisitStatus;
  visited_at?: string;
  feedback?: string;
  created_at: string;
}

export interface ColdData {
  id: string;
  company_id: string;
  full_name: string;
  phone: string;
  alternate_phone?: string;
  city?: string;
  location?: string;
  source: string;
  notes?: string;
  status: ColdStatus;
  assigned_to: string; // User ID
  converted_lead_id?: string;
  created_by: string; // User ID
  created_at: string;
  updated_at: string;
}

export interface Project {
  id: string;
  company_id: string;
  name: string;
  builder_name: string;
  rera_number?: string;
  city: string;
  location?: string;
  description?: string;
  amenities: string[]; // JSONB represented as string array
  possession_date?: string; // Date
  status: 'active' | 'sold_out' | 'on_hold';
  created_at: string;
}

export interface InventoryUnit {
  id: string;
  project_id: string;
  company_id: string;
  unit_number: string;
  tower: string;
  floor: number;
  configuration: string; // e.g., "1BHK" | "2BHK" | "3BHK"
  carpet_area_sqft?: number;
  buildup_area_sqft?: number;
  facing?: string;
  base_price_per_sqft: number;
  plc_charges?: number;
  parking_charges?: number;
  other_charges?: number;
  total_price: number; // base_price_per_sqft * buildup (or similar) + plc + parking + other
  status: UnitStatus;
  blocked_by?: string; // User ID
  blocked_at?: string; // timestamp
  booking_lead_id?: string; // Lead ID
}

export interface DashboardStats {
  leadsWithoutFollowup: number;
  followupsDueToday: number;
  overdueFollowups: number;
  upcomingFollowups: number;
  siteVisitsToday: number;
  upcomingSiteVisits: number;
}
