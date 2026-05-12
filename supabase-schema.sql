-- ============================================================
-- GymFlow Pro MVP — Supabase SQL Schema
-- Run this in: Supabase Dashboard → SQL Editor → New Query
-- ============================================================

-- Members
CREATE TABLE members (
  id              UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  member_code     TEXT UNIQUE NOT NULL,
  first_name      TEXT NOT NULL,
  last_name       TEXT NOT NULL,
  email           TEXT,
  phone           TEXT NOT NULL,
  gender          TEXT,
  status          TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE','EXPIRED','FROZEN','CANCELLED')),
  emergency_name  TEXT,
  emergency_phone TEXT,
  medical_notes   TEXT,
  joined_at       TIMESTAMPTZ DEFAULT NOW(),
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- Plans
CREATE TABLE plans (
  id            UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name          TEXT NOT NULL,
  description   TEXT,
  price         NUMERIC(10,2) NOT NULL,
  duration_days INT NOT NULL DEFAULT 30,
  features      TEXT[] DEFAULT '{}',
  color         TEXT DEFAULT '#8b5cf6',
  is_active     BOOLEAN DEFAULT TRUE,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- Memberships
CREATE TABLE memberships (
  id         UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  member_id  UUID REFERENCES members(id) ON DELETE CASCADE,
  plan_id    UUID REFERENCES plans(id),
  start_date TIMESTAMPTZ NOT NULL,
  end_date   TIMESTAMPTZ NOT NULL,
  status     TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE','EXPIRED','FROZEN','CANCELLED')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Payments
CREATE TABLE payments (
  id            UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  member_id     UUID REFERENCES members(id) ON DELETE CASCADE,
  membership_id UUID REFERENCES memberships(id),
  amount        NUMERIC(10,2) NOT NULL,
  method        TEXT NOT NULL,
  description   TEXT,
  paid_at       TIMESTAMPTZ DEFAULT NOW(),
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- Attendance Logs
CREATE TABLE attendance_logs (
  id        UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  member_id UUID REFERENCES members(id) ON DELETE CASCADE,
  type      TEXT NOT NULL DEFAULT 'CHECK_IN' CHECK (type IN ('CHECK_IN','CHECK_OUT')),
  timestamp TIMESTAMPTZ DEFAULT NOW(),
  method    TEXT DEFAULT 'MANUAL'
);

-- Trainers
CREATE TABLE trainers (
  id               UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  first_name       TEXT NOT NULL,
  last_name        TEXT NOT NULL,
  email            TEXT UNIQUE NOT NULL,
  phone            TEXT,
  specializations  TEXT[] DEFAULT '{}',
  is_active        BOOLEAN DEFAULT TRUE,
  is_full_time     BOOLEAN DEFAULT TRUE,
  created_at       TIMESTAMPTZ DEFAULT NOW()
);

-- ── Indexes ───────────────────────────────────────────────────
CREATE INDEX ON members(status);
CREATE INDEX ON members(member_code);
CREATE INDEX ON memberships(member_id);
CREATE INDEX ON memberships(status);
CREATE INDEX ON memberships(end_date);
CREATE INDEX ON payments(member_id);
CREATE INDEX ON payments(paid_at);
CREATE INDEX ON attendance_logs(member_id);
CREATE INDEX ON attendance_logs(timestamp);

-- ── Row Level Security ────────────────────────────────────────
ALTER TABLE members        ENABLE ROW LEVEL SECURITY;
ALTER TABLE plans          ENABLE ROW LEVEL SECURITY;
ALTER TABLE memberships    ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments       ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE trainers       ENABLE ROW LEVEL SECURITY;

-- Allow all authenticated users full access (gym staff)
CREATE POLICY "Authenticated full access" ON members        FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated full access" ON plans          FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated full access" ON memberships    FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated full access" ON payments       FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated full access" ON attendance_logs FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated full access" ON trainers       FOR ALL USING (auth.role() = 'authenticated');

-- ── Seed Data ─────────────────────────────────────────────────
INSERT INTO plans (name, description, price, duration_days, features, color) VALUES
  ('Basic',    'Essential gym access',        400,  30, ARRAY['Gym floor access','Locker room','2x trainer consult','Mobile app access'],                                                             '#06b6d4'),
  ('Standard', 'Great value with classes',    600,  30, ARRAY['All Basic features','Group classes','Unlimited trainer consult','Progress tracking','Guest pass x2'],                                 '#22c55e'),
  ('Premium',  'All-inclusive elite plan',    850,  30, ARRAY['All Standard features','Personal trainer 4x/month','Nutrition guidance','Spa & sauna access','Priority booking','Unlimited guests'], '#8b5cf6'),
  ('Student',  'Discounted for students',     350,  30, ARRAY['Gym floor access','Off-peak hours only','Student ID required','Group classes'],                                                        '#f59e0b');

INSERT INTO members (member_code, first_name, last_name, phone, email, status) VALUES
  ('GF-0001', 'Ama',   'Mensah',   '+233241000001', 'ama@example.com',   'ACTIVE'),
  ('GF-0002', 'Kwame', 'Boateng',  '+233241000002', 'kwame@example.com', 'ACTIVE'),
  ('GF-0003', 'Efua',  'Asante',   '+233241000003', 'efua@example.com',  'ACTIVE'),
  ('GF-0004', 'Kofi',  'Mensah',   '+233241000004', 'kofi@example.com',  'ACTIVE'),
  ('GF-0005', 'Abena', 'Owusu',    '+233241000005', 'abena@example.com', 'ACTIVE'),
  ('GF-0006', 'Yaw',   'Darko',    '+233241000006', 'yaw@example.com',   'EXPIRED');

INSERT INTO trainers (first_name, last_name, email, phone, specializations, is_full_time) VALUES
  ('Emmanuel', 'Koffi',  'emmanuel@gymflow.io', '+233241110001', ARRAY['Strength & Conditioning','Powerlifting'], TRUE),
  ('Abena',    'Mensah', 'abena@gymflow.io',    '+233241110002', ARRAY['Yoga','Wellness','Pilates'],              TRUE),
  ('Marcus',   'Asante', 'marcus@gymflow.io',   '+233241110003', ARRAY['CrossFit','HIIT'],                        FALSE);
