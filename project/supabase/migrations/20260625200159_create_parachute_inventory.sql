/*
# Parachute Inventory System - PERCEPTION DES PARACHUTES BOI

## Overview
Creates the complete database schema for a parachute inventory management system
used during jump operations. Tracks checkout/checkin of parachutes to personnel.

## Tables

### personnel
Stores jump personnel (parachutists). Created on-the-fly when a new name is entered.
- id: UUID primary key
- first_name, last_name: person's name
- created_at: timestamp

### parachutes
Core inventory table. Each row is one parachute unit.
- id: UUID primary key
- number: display name (e.g. "BOI 01", "SIGMA 01")
- category: BOI | TANDEM | PRECISION
- container: container model name
- main_canopy: main canopy model/size
- reserve_canopy: reserve canopy model
- status: Available | Checked Out | Maintenance | Reserve Repack | Reserved
- current_person_id: FK to personnel (nullable)
- checkout_time: when last checked out
- checkin_time: when last checked in
- jump_count: total jumps on this rig
- reserve_packed_date: date reserve was last packed
- reserve_valid_until: computed = reserve_packed_date + 1 year

### movements
Audit log of every checkout/checkin event.
- id: UUID primary key
- parachute_id: FK to parachutes
- personnel_id: FK to personnel
- checkout_time: when checked out
- checkin_time: when checked in (null while out)

## Security
- RLS enabled on all tables
- No auth required (operational field tool) - anon + authenticated access
*/

-- PERSONNEL TABLE
CREATE TABLE IF NOT EXISTS personnel (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  first_name text NOT NULL,
  last_name text NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE personnel ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_personnel" ON personnel;
CREATE POLICY "anon_select_personnel" ON personnel FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_personnel" ON personnel;
CREATE POLICY "anon_insert_personnel" ON personnel FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_personnel" ON personnel;
CREATE POLICY "anon_update_personnel" ON personnel FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_personnel" ON personnel;
CREATE POLICY "anon_delete_personnel" ON personnel FOR DELETE
  TO anon, authenticated USING (true);

-- PARACHUTES TABLE
CREATE TABLE IF NOT EXISTS parachutes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  number text NOT NULL,
  category text NOT NULL CHECK (category IN ('BOI', 'TANDEM', 'PRECISION')),
  container text NOT NULL,
  main_canopy text NOT NULL,
  reserve_canopy text NOT NULL,
  status text NOT NULL DEFAULT 'Available' CHECK (status IN ('Available', 'Checked Out', 'Maintenance', 'Reserve Repack', 'Reserved')),
  current_person_id uuid REFERENCES personnel(id) ON DELETE SET NULL,
  checkout_time timestamptz,
  checkin_time timestamptz,
  jump_count integer NOT NULL DEFAULT 0,
  reserve_packed_date date,
  reserve_valid_until date GENERATED ALWAYS AS (reserve_packed_date + interval '1 year') STORED,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE parachutes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_parachutes" ON parachutes;
CREATE POLICY "anon_select_parachutes" ON parachutes FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_parachutes" ON parachutes;
CREATE POLICY "anon_insert_parachutes" ON parachutes FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_parachutes" ON parachutes;
CREATE POLICY "anon_update_parachutes" ON parachutes FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_parachutes" ON parachutes;
CREATE POLICY "anon_delete_parachutes" ON parachutes FOR DELETE
  TO anon, authenticated USING (true);

-- MOVEMENTS TABLE
CREATE TABLE IF NOT EXISTS movements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  parachute_id uuid NOT NULL REFERENCES parachutes(id) ON DELETE CASCADE,
  personnel_id uuid NOT NULL REFERENCES personnel(id) ON DELETE CASCADE,
  checkout_time timestamptz NOT NULL DEFAULT now(),
  checkin_time timestamptz,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE movements ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_movements" ON movements;
CREATE POLICY "anon_select_movements" ON movements FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_movements" ON movements;
CREATE POLICY "anon_insert_movements" ON movements FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_movements" ON movements;
CREATE POLICY "anon_update_movements" ON movements FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_movements" ON movements;
CREATE POLICY "anon_delete_movements" ON movements FOR DELETE
  TO anon, authenticated USING (true);

-- INDEXES
CREATE INDEX IF NOT EXISTS idx_parachutes_status ON parachutes(status);
CREATE INDEX IF NOT EXISTS idx_parachutes_category ON parachutes(category);
CREATE INDEX IF NOT EXISTS idx_parachutes_current_person ON parachutes(current_person_id);
CREATE INDEX IF NOT EXISTS idx_movements_parachute ON movements(parachute_id);
CREATE INDEX IF NOT EXISTS idx_movements_personnel ON movements(personnel_id);
CREATE INDEX IF NOT EXISTS idx_movements_checkout_time ON movements(checkout_time DESC);
CREATE INDEX IF NOT EXISTS idx_personnel_name ON personnel(last_name, first_name);

-- SEED DATA: BOI parachutes
INSERT INTO parachutes (number, category, container, main_canopy, reserve_canopy, status, reserve_packed_date)
VALUES
  ('BOI 01', 'BOI', 'JAVELIN', 'NAVIGATOR 260', 'OPTIMUM 243', 'Available', CURRENT_DATE - interval '6 months'),
  ('BOI 02', 'BOI', 'JAVELIN', 'NAVIGATOR 230', 'OPTIMUM 220', 'Available', CURRENT_DATE - interval '5 months'),
  ('BOI 03', 'BOI', 'JAVELIN', 'NAVIGATOR 230', 'OPTIMUM 220', 'Available', CURRENT_DATE - interval '4 months'),
  ('BOI 04', 'BOI', 'JAVELIN', 'NAVIGATOR 230', 'OPTIMUM 220', 'Available', CURRENT_DATE - interval '3 months'),
  ('BOI 05', 'BOI', 'JAVELIN', 'ICARUS STUDENT 240', 'PD 235 R', 'Available', CURRENT_DATE - interval '7 months'),
  ('BOI 06', 'BOI', 'JAVELIN', 'ICARUS STUDENT 240', 'PD 235 R', 'Available', CURRENT_DATE - interval '2 months'),
  ('BOI 07', 'BOI', 'JAVELIN', 'ICARUS STUDENT 240', 'PD 235 R', 'Available', CURRENT_DATE - interval '1 month'),
  ('BOI 08', 'BOI', 'JAVELIN', 'SILHOUETTE 230', 'PD 193 R', 'Available', CURRENT_DATE - interval '8 months'),
  ('BOI 09', 'BOI', 'JAVELIN', 'SILHOUETTE 230', 'PD 193 R', 'Available', CURRENT_DATE - interval '9 months'),
  ('BOI 10', 'BOI', 'JAVELIN', 'SILHOUETTE 230', 'PD 193 R', 'Available', CURRENT_DATE - interval '10 months'),
  ('BOI 11', 'BOI', 'VECTOR', 'PULSE 210', 'OPTIMUM 193', 'Available', CURRENT_DATE - interval '11 months'),
  ('BOI 12', 'BOI', 'VECTOR', 'PULSE 210', 'OPTIMUM 193', 'Available', CURRENT_DATE - interval '4 months'),
  ('BOI 13', 'BOI', 'VECTOR', 'PULSE 210', 'OPTIMUM 193', 'Available', CURRENT_DATE - interval '5 months'),
  -- TANDEM
  ('SIGMA 01 TEGO', 'TANDEM', 'SIGMA', 'ICARUS 400', 'VR 360', 'Available', CURRENT_DATE - interval '3 months'),
  ('SIGMA 02 VERT', 'TANDEM', 'SIGMA', 'ICARUS 400', 'VR 360', 'Available', CURRENT_DATE - interval '2 months'),
  ('SIGMA 03 JAUNE', 'TANDEM', 'SIGMA', 'ICARUS 400', 'VR 360', 'Available', CURRENT_DATE - interval '1 month'),
  ('SIGMA 04 BLEU', 'TANDEM', 'SIGMA', 'ICARUS 400', 'VR 360', 'Available', CURRENT_DATE - interval '6 months'),
  -- PRECISION
  ('PA 01', 'PRECISION', 'ZERO', 'ZERO 275', 'PD 235 R', 'Available', CURRENT_DATE - interval '5 months'),
  ('PA 02', 'PRECISION', 'ZERO', 'ZERO 275', 'PD 235 R', 'Available', CURRENT_DATE - interval '4 months'),
  ('PA 03', 'PRECISION', 'ZERO', 'ZERO 275', 'PD 235 R', 'Available', CURRENT_DATE - interval '3 months'),
  ('PA 04', 'PRECISION', 'ZERO', 'ZERO 275', 'PD 235 R', 'Available', CURRENT_DATE - interval '7 months')
ON CONFLICT DO NOTHING;
