-- ImCRM Production-Ready PostgreSQL / Supabase Schema Migration
-- Designed in compliance with the ImCRM Product Requirements Document

-- 1. EXTENSIONS & CUSTOM TYPES
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Role Enum
CREATE TYPE user_role AS ENUM (
  'super_admin',
  'company_owner',
  'manager',
  'sales_executive',
  'telecaller'
);

-- Project Status
CREATE TYPE project_status AS ENUM (
  'active',
  'sold_out',
  'on_hold'
);

-- Unit/Inventory Status
CREATE TYPE unit_status AS ENUM (
  'available',
  'blocked',
  'booked',
  'registered',
  'cancelled'
);

-- Site Visit Status
CREATE TYPE site_visit_status AS ENUM (
  'scheduled',
  'confirmed',
  'visited',
  'cancelled'
);


-- 2. CORE TABLES

-- Table: companies
CREATE TABLE companies (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  owner_user_id UUID, -- Will point to users.id as FK later or handled logically
  subscription_plan TEXT NOT NULL DEFAULT 'starter',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Table: users (extends auth.users in Supabase setup)
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  phone TEXT,
  email TEXT UNIQUE NOT NULL,
  role user_role NOT NULL DEFAULT 'sales_executive',
  manager_id UUID REFERENCES users(id) ON DELETE SET NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Self-referential update on companies for owner_user_id
ALTER TABLE companies ADD CONSTRAINT fk_companies_owner_user FOREIGN KEY (owner_user_id) REFERENCES users(id) ON DELETE SET NULL;


-- Table: cold_data
CREATE TABLE cold_data (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  alternate_phone TEXT,
  city TEXT,
  location TEXT,
  source TEXT NOT NULL,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'New', -- New, Attempted, Connected, Followup Required, Interested, Not Interested, Wrong Number, Duplicate, Converted To Lead
  assigned_to UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  converted_lead_id UUID, -- Will link to leads table
  created_by UUID NOT NULL REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- Table: leads
CREATE TABLE leads (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  alternate_phone TEXT,
  email TEXT,
  city TEXT,
  location TEXT,
  source TEXT NOT NULL DEFAULT 'portal',
  project_interests UUID[] DEFAULT '{}', -- Array of project GUIDs
  budget_min NUMERIC,
  budget_max NUMERIC,
  bedroom_preference TEXT, -- "1BHK" | "2BHK" | "3BHK" etc.
  status TEXT NOT NULL DEFAULT 'New', -- New, Attempted, Connected, Followup Scheduled, Interested, Site Visit Scheduled, Site Visit Done, Negotiation, Booking Done, Not Interested, Lost, Invalid
  assigned_to UUID REFERENCES users(id) ON DELETE SET NULL,
  booking_amount NUMERIC,
  booking_date DATE,
  converted_from_cold_id UUID REFERENCES cold_data(id) ON DELETE SET NULL,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Add foreign key constraint back to cold_data if applicable
ALTER TABLE cold_data ADD CONSTRAINT fk_cold_data_converted_lead FOREIGN KEY (converted_lead_id) REFERENCES leads(id) ON DELETE SET NULL;


-- Table: lead_status_updates
CREATE TABLE lead_status_updates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  lead_id UUID NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  previous_status TEXT NOT NULL,
  new_status TEXT NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- Table: followups
CREATE TABLE followups (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  lead_id UUID NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  scheduled_at TIMESTAMPTZ NOT NULL,
  type TEXT NOT NULL DEFAULT 'Call', -- Call / WhatsApp / In-Person
  notes TEXT, -- Agenda
  completed BOOLEAN NOT NULL DEFAULT FALSE,
  completed_at TIMESTAMPTZ,
  outcome_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- Table: projects
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  builder_name TEXT,
  rera_number TEXT,
  city TEXT NOT NULL,
  location TEXT,
  description TEXT,
  amenities JSONB DEFAULT '[]'::jsonb,
  possession_date DATE,
  status TEXT NOT NULL DEFAULT 'active', -- active, sold_out, on_hold
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- Table: site_visits
CREATE TABLE site_visits (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  lead_id UUID NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  scheduled_date DATE NOT NULL,
  scheduled_time TIME NOT NULL,
  visitors_count INT NOT NULL DEFAULT 1,
  transport_arranged BOOLEAN NOT NULL DEFAULT FALSE,
  status site_visit_status NOT NULL DEFAULT 'scheduled',
  visited_at TIMESTAMPTZ,
  feedback TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- Table: inventory_units
CREATE TABLE inventory_units (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  unit_number TEXT NOT NULL,
  tower TEXT NOT NULL,
  floor INT NOT NULL,
  configuration TEXT NOT NULL, -- "1BHK", "2BHK", "3BHK", etc.
  carpet_area_sqft NUMERIC,
  buildup_area_sqft NUMERIC,
  facing TEXT,
  base_price_per_sqft NUMERIC NOT NULL,
  plc_charges NUMERIC DEFAULT 0,
  parking_charges NUMERIC DEFAULT 0,
  other_charges NUMERIC DEFAULT 0,
  total_price NUMERIC GENERATED ALWAYS AS (
    (base_price_per_sqft * COALESCE(buildup_area_sqft, 0)) + COALESCE(plc_charges, 0) + COALESCE(parking_charges, 0) + COALESCE(other_charges, 0)
  ) STORED,
  status unit_status NOT NULL DEFAULT 'available',
  blocked_by UUID REFERENCES users(id) ON DELETE SET NULL,
  blocked_at TIMESTAMPTZ,
  booking_lead_id UUID REFERENCES leads(id) ON DELETE SET NULL
);


-- 3. KEY INDEXES (Page 23 PRD)
CREATE INDEX idx_leads_company_status ON leads (company_id, status);
CREATE INDEX idx_leads_assigned_to ON leads (assigned_to);
CREATE INDEX idx_followups_scheduled ON followups (company_id, scheduled_at, completed);
CREATE INDEX idx_site_visits_date ON site_visits (company_id, scheduled_date);
CREATE INDEX idx_status_updates_user_date ON lead_status_updates (user_id, created_at);
CREATE INDEX idx_cold_data_phone ON cold_data (company_id, phone);
CREATE INDEX idx_inventory_project_status ON inventory_units (project_id, status);


-- 4. ROW-LEVEL SECURITY (RLS) POLICIES (Page 23 PRD)
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE cold_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_visits ENABLE ROW LEVEL SECURITY;
ALTER TABLE followups ENABLE ROW LEVEL SECURITY;
ALTER TABLE lead_status_updates ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_units ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;

-- Dynamic functions to fetch user contextual details from session metadata
CREATE OR REPLACE FUNCTION get_current_user_role()
RETURNS TEXT AS $$
  SELECT (auth.jwt() ->> 'role')::TEXT;
$$ LANGUAGE sql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION get_current_user_company_id()
RETURNS UUID AS $$
  SELECT (auth.jwt() -> 'user_metadata' ->> 'company_id')::UUID;
$$ LANGUAGE sql SECURITY DEFINER;

-- Leads Policies
CREATE POLICY policy_leads_access ON leads
  FOR ALL TO authenticated
  USING (
    assigned_to = auth.uid() OR
    company_id IN (
      SELECT company_id FROM users
      WHERE id = auth.uid() AND role IN ('manager', 'company_owner', 'super_admin')
    )
  );

-- Cold Data Policies
CREATE POLICY policy_cold_data_access ON cold_data
  FOR ALL TO authenticated
  USING (
    assigned_to = auth.uid() OR
    company_id IN (
      SELECT company_id FROM users
      WHERE id = auth.uid() AND role IN ('manager', 'company_owner', 'super_admin')
    )
  );

-- Site Visits Policies
CREATE POLICY policy_site_visits_access ON site_visits
  FOR ALL TO authenticated
  USING (
    user_id = auth.uid() OR
    company_id IN (
      SELECT company_id FROM users
      WHERE id = auth.uid() AND role IN ('manager', 'company_owner', 'super_admin')
    )
  );

-- Followups Policies
CREATE POLICY policy_followups_access ON followups
  FOR ALL TO authenticated
  USING (
    user_id = auth.uid() OR
    company_id IN (
      SELECT company_id FROM users
      WHERE id = auth.uid() AND role IN ('manager', 'company_owner', 'super_admin')
    )
  );

-- Status Updates Policies
CREATE POLICY policy_status_updates_access ON lead_status_updates
  FOR ALL TO authenticated
  USING (
    company_id IN (
      SELECT company_id FROM users
      WHERE id = auth.uid()
    )
  );

-- Inventory Unit Policies
CREATE POLICY policy_inventory_units_access ON inventory_units
  FOR ALL TO authenticated
  USING (
    company_id IN (
      SELECT company_id FROM users
      WHERE id = auth.uid()
    )
  )
  WITH CHECK (
    company_id IN (
      SELECT company_id FROM users
      WHERE id = auth.uid() AND role IN ('manager', 'company_owner', 'super_admin')
    ) OR
    -- Sales exec can updates status for blocking only
    status = 'blocked'
  );

-- Projects Policies
CREATE POLICY policy_projects_access ON projects
  FOR ALL TO authenticated
  USING (
    company_id IN (
      SELECT company_id FROM users
      WHERE id = auth.uid()
    )
  );

-- Companies Policies
CREATE POLICY policy_companies_access ON companies
  FOR ALL TO authenticated
  USING (
    id IN (
      SELECT company_id FROM users
      WHERE id = auth.uid()
    )
  );


-- 5. SEED DATA (Page 19-22 Details)

-- Insert a default demo company
INSERT INTO companies (id, name, slug, subscription_plan, is_active)
VALUES (
  '99999999-9999-9999-9999-999999999999',
  'ImCRM Demo Agency',
  'imcrm-demo',
  'pro',
  TRUE
);

-- Insert Users (Owner, Manager, Sales Exec, Telecaller)
-- Super Admin / Company Owner
INSERT INTO users (id, company_id, full_name, phone, email, role, is_active, avatar_url)
VALUES (
  '11111111-1111-1111-1111-111111111111',
  '99999999-9999-9999-9999-999999999999',
  'Sam Owner',
  '+11234567890',
  'owner@imcrm.co',
  'company_owner',
  TRUE,
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=250&auto=format&fit=crop'
);

-- Branch Manager
INSERT INTO users (id, company_id, full_name, phone, email, role, manager_id, is_active, avatar_url)
VALUES (
  '22222222-2222-2222-2222-222222222222',
  '99999999-9999-9999-9999-999999999999',
  'Jane Manager',
  '+11234567891',
  'manager@imcrm.co',
  'manager',
  '11111111-1111-1111-1111-111111111111',
  TRUE,
  'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=250&auto=format&fit=crop'
);

-- Sales Executive 1
INSERT INTO users (id, company_id, full_name, phone, email, role, manager_id, is_active, avatar_url)
VALUES (
  '33333333-3333-3333-3333-333333333333',
  '99999999-9999-9999-9999-999999999999',
  'John Sales',
  '+11234567892',
  'sales@imcrm.co',
  'sales_executive',
  '22222222-2222-2222-2222-222222222222',
  TRUE,
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=250&auto=format&fit=crop'
);

-- Telecaller 1
INSERT INTO users (id, company_id, full_name, phone, email, role, manager_id, is_active, avatar_url)
VALUES (
  '44444444-4444-4444-4444-444444444444',
  '99999999-9999-9999-9999-999999999999',
  'Sara Telecaller',
  '+11234567893',
  'telecaller@imcrm.co',
  'telecaller',
  '22222222-2222-2222-2222-222222222222',
  TRUE,
  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=250&auto=format&fit=crop'
);

-- Update company owner user ID reference
UPDATE companies SET owner_user_id = '11111111-1111-1111-1111-111111111111' WHERE id = '99999999-9999-9999-9999-999999999999';

-- Seed Projects
INSERT INTO projects (id, company_id, name, builder_name, rera_number, city, location, description, amenities, possession_date, status)
VALUES (
  '10000000-1000-1000-1000-100000000000',
  '99999999-9999-9999-9999-999999999999',
  'Aura Heights',
  'Luxe Builders Group',
  'PRM/MUM/RERA/1234455',
  'Mumbai',
  'Andheri West, Near Link Road',
  'Premium Ultra-Luxury high rise towers featuring spacious layout and 40+ dynamic lifestyle amenities.',
  '["Swimming Pool", "Skateboard Garden", "Clubhouse", "Gymnasium", "Children Play Area", "Mini Theater"]'::jsonb,
  '2028-12-31',
  'active'
);

INSERT INTO projects (id, company_id, name, builder_name, rera_number, city, location, description, amenities, possession_date, status)
VALUES (
  '20000000-2000-2000-2000-200000000000',
  '99999999-9999-9999-9999-999999999999',
  'Golden Valley Estates',
  'Greenfield Developers',
  'PRM/BLR/RERA/998811',
  'Bangalore',
  'Whitefield, Behind ITPL',
  'Scenic row villas and low rise smart homes nestled with spacious backyards and beautiful green belts.',
  '["Tennis Courts", "Organic Farm Garden",  "Yoga Deck", "Spa & Wellness Pavillion", "Charging Stations"]'::jsonb,
  '2027-06-30',
  'active'
);

-- Seed Inventory Units (For Aura Heights)
INSERT INTO inventory_units (id, project_id, company_id, unit_number, tower, floor, configuration, carpet_area_sqft, buildup_area_sqft, facing, base_price_per_sqft, plc_charges, parking_charges, other_charges, status)
VALUES
('01000000-0000-0000-0000-000000000001', '10000000-1000-1000-1000-100000000000', '99999999-9999-9999-9999-999999999999', 'A-101', 'Tower A', 1, '1BHK', 450, 520, 'East', 15000, 50000, 300000, 150000, 'available'),
('01000000-0000-0000-0000-000000000002', '10000000-1000-1000-1000-100000000000', '99999999-9999-9999-9999-999999999999', 'A-102', 'Tower A', 1, '2BHK', 750, 880, 'West', 15000, 0, 300000, 180000, 'available'),
('01000000-0000-0000-0000-000000000003', '10000000-1000-1000-1000-100000000000', '99999999-9999-9999-9999-999999999999', 'A-201', 'Tower A', 2, '2BHK', 750, 880, 'North', 15500, 75000, 300000, 180000, 'blocked'),
('01000000-0000-0000-0000-000000000004', '10000000-1000-1000-1000-100000000000', '99999999-9999-9999-9999-999999999999', 'A-301', 'Tower A', 3, '3BHK', 1100, 1300, 'East', 16000, 120000, 300000, 220000, 'booked');

-- Seed Inventory Units (For Golden Valley)
INSERT INTO inventory_units (id, project_id, company_id, unit_number, tower, floor, configuration, carpet_area_sqft, buildup_area_sqft, facing, base_price_per_sqft, plc_charges, parking_charges, other_charges, status)
VALUES
('02000000-0000-0000-0000-000000000001', '20000000-2000-2000-2000-200000000000', '99999999-9999-9999-9999-999999999999', 'V-01', 'Villa Block 1', 1, '3BHK', 1800, 2100, 'East', 12000, 250000, 400000, 300000, 'available'),
('02000000-0000-0000-0000-000000000002', '20000000-2000-2000-2000-200000000000', '99999999-9999-9999-9999-999999999999', 'V-02', 'Villa Block 1', 1, '3BHK', 1800, 2100, 'West', 12000, 150000, 400000, 300000, 'available'),
('02000000-0000-0000-0000-000000000003', '20000000-2000-2000-2000-200000000000', '99999999-9999-9999-9999-999999999999', 'V-03', 'Villa Block 1', 2, 'Penthouse', 2500, 2900, 'North', 14000, 350000, 400000, 350000, 'available');
