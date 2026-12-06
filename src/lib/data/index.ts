import { isSupabaseConfigured } from '../config';
import { memoryRepo } from './memory';
import type { Repository } from './repository';
import { supabaseRepo } from './supabase';

/** Picks the data backend from environment configuration. */
export function getRepo(): Repository {
  return isSupabaseConfigured() ? supabaseRepo : memoryRepo;
}
