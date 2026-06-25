export type ParachuteStatus = 'Available' | 'Checked Out' | 'Maintenance' | 'Reserve Repack';
export type ParachuteCategory = 'BOI' | 'TANDEM' | 'PRECISION';

export interface Personnel {
  id: string;
  first_name: string;
  last_name: string;
  created_at: string;
}

export interface Parachute {
  id: string;
  number: string;
  category: ParachuteCategory;
  container: string;
  main_canopy: string;
  reserve_canopy: string;
  status: ParachuteStatus;
  current_person_id: string | null;
  checkout_time: string | null;
  checkin_time: string | null;
  jump_count: number;
  reserve_packed_date: string | null;
  reserve_valid_until: string | null;
  created_at: string;
  personnel?: Personnel | null;
}

export interface Movement {
  id: string;
  parachute_id: string;
  personnel_id: string;
  checkout_time: string;
  checkin_time: string | null;
  week_number: number | null;
  week_year: number | null;
  session_type: string | null;
  created_at: string;
  personnel?: Personnel;
  parachute?: Parachute;
}

export interface Database {
  public: {
    Tables: {
      personnel: {
        Row: Personnel;
        Insert: Omit<Personnel, 'id' | 'created_at'>;
        Update: Partial<Omit<Personnel, 'id' | 'created_at'>>;
      };
      parachutes: {
        Row: Parachute;
        Insert: Omit<Parachute, 'id' | 'created_at' | 'reserve_valid_until' | 'personnel'>;
        Update: Partial<Omit<Parachute, 'id' | 'created_at' | 'reserve_valid_until' | 'personnel'>>;
      };
      movements: {
        Row: Movement;
        Insert: Omit<Movement, 'id' | 'created_at' | 'personnel' | 'parachute'>;
        Update: Partial<Omit<Movement, 'id' | 'created_at' | 'personnel' | 'parachute'>>;
      };
    };
  };
}

/** Retourne toutes les semaines ISO d'une année sous la forme [{week, label}] */
export function getWeeksOfYear(year: number): { week: number; label: string }[] {
  const weeks: { week: number; label: string }[] = [];
  const d = new Date(year, 0, 4); // 4 jan est toujours en semaine 1
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); // lundi de la semaine 1
  let w = 1;
  while (d.getFullYear() <= year || w === 1) {
    const monday = new Date(d);
    const sunday = new Date(d);
    sunday.setDate(sunday.getDate() + 6);
    const fmt = (dd: Date) =>
      `${String(dd.getDate()).padStart(2, '0')}/${String(dd.getMonth() + 1).padStart(2, '0')}`;
    weeks.push({ week: w, label: `S${String(w).padStart(2, '0')} — ${fmt(monday)} au ${fmt(sunday)}` });
    d.setDate(d.getDate() + 7);
    w++;
    if (w > 53) break;
    // Stop after we've left the year
    if (monday.getFullYear() > year && w > 1) break;
  }
  return weeks;
}
