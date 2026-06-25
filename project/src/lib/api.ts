import { supabase } from './supabase';
import type { Parachute, Personnel, Movement, ParachuteStatus } from './types';

export async function fetchParachutes(): Promise<Parachute[]> {
  const { data, error } = await supabase
    .from('parachutes')
    .select('*, personnel:current_person_id(id, first_name, last_name)')
    .order('number');
  if (error) throw error;
  return data as Parachute[];
}

export async function fetchParachuteById(id: string): Promise<Parachute | null> {
  const { data, error } = await supabase
    .from('parachutes')
    .select('*, personnel:current_person_id(id, first_name, last_name)')
    .eq('id', id)
    .maybeSingle();
  if (error) throw error;
  return data as Parachute | null;
}

export async function fetchMovementsByParachute(parachuteId: string, limit = 5): Promise<Movement[]> {
  const { data, error } = await supabase
    .from('movements')
    .select('*, personnel(id, first_name, last_name)')
    .eq('parachute_id', parachuteId)
    .order('checkout_time', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data as Movement[];
}

export async function fetchAllMovements(): Promise<Movement[]> {
  const { data, error } = await supabase
    .from('movements')
    .select('*, personnel(id, first_name, last_name), parachute:parachute_id(id, number, category)')
    .order('checkout_time', { ascending: false })
    .limit(200);
  if (error) throw error;
  return data as Movement[];
}

export async function searchPersonnel(query: string): Promise<Personnel[]> {
  if (!query.trim()) return [];
  const q = query.trim().toUpperCase();
  const { data, error } = await supabase
    .from('personnel')
    .select('*')
    .or(`last_name.ilike.${q}%,first_name.ilike.${q}%`)
    .order('last_name')
    .limit(10);
  if (error) throw error;
  return data;
}

export async function findOrCreatePersonnel(firstName: string, lastName: string): Promise<Personnel> {
  const fn = firstName.trim().toUpperCase();
  const ln = lastName.trim().toUpperCase();

  const { data: existing } = await supabase
    .from('personnel')
    .select('*')
    .ilike('first_name', fn)
    .ilike('last_name', ln)
    .maybeSingle();

  if (existing) return existing;

  const { data: created, error } = await supabase
    .from('personnel')
    .insert({ first_name: fn, last_name: ln })
    .select()
    .single();

  if (error) throw error;
  return created;
}

export async function checkoutParachute(
  parachuteId: string,
  personnelId: string,
  weekNumber?: number,
  weekYear?: number,
  sessionType?: string,
): Promise<void> {
  const now = new Date().toISOString();
  const { error: moveError } = await supabase
    .from('movements')
    .insert({
      parachute_id: parachuteId,
      personnel_id: personnelId,
      checkout_time: now,
      week_number: weekNumber ?? null,
      week_year: weekYear ?? null,
      session_type: sessionType?.trim() || null,
    });
  if (moveError) throw moveError;

  const { error: updateError } = await supabase
    .from('parachutes')
    .update({ status: 'Checked Out', current_person_id: personnelId, checkout_time: now, checkin_time: null })
    .eq('id', parachuteId);
  if (updateError) throw updateError;
}

export async function checkinParachute(parachuteId: string): Promise<void> {
  const now = new Date().toISOString();

  const { data: movement } = await supabase
    .from('movements')
    .select('id')
    .eq('parachute_id', parachuteId)
    .is('checkin_time', null)
    .order('checkout_time', { ascending: false })
    .maybeSingle();

  if (movement) {
    await supabase
      .from('movements')
      .update({ checkin_time: now })
      .eq('id', movement.id);
  }

  await supabase
    .from('parachutes')
    .update({ status: 'Available', current_person_id: null, checkin_time: now, checkout_time: null })
    .eq('id', parachuteId);
}

export async function updateParachute(id: string, updates: Partial<Omit<Parachute, 'id' | 'created_at' | 'reserve_valid_until' | 'personnel'>>): Promise<void> {
  const { error } = await supabase
    .from('parachutes')
    .update(updates)
    .eq('id', id);
  if (error) throw error;
}

export async function createParachute(data: Omit<Parachute, 'id' | 'created_at' | 'reserve_valid_until' | 'personnel' | 'current_person_id' | 'checkout_time' | 'checkin_time'>): Promise<void> {
  const { error } = await supabase
    .from('parachutes')
    .insert({ ...data, status: data.status || 'Available', current_person_id: null, checkout_time: null, checkin_time: null });
  if (error) throw error;
}

export async function deleteParachute(id: string): Promise<void> {
  const { error } = await supabase.from('parachutes').delete().eq('id', id);
  if (error) throw error;
}

export async function fetchParachutesByPerson(personnelId: string): Promise<Parachute[]> {
  const { data, error } = await supabase
    .from('parachutes')
    .select('*, personnel:current_person_id(id, first_name, last_name)')
    .eq('current_person_id', personnelId)
    .eq('status', 'Checked Out');
  if (error) throw error;
  return data as Parachute[];
}
