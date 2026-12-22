import supabase from '../lib/supabaseClient';
import {
  Client,
  Project,
  TeamMember,
  TeamPaymentRecord,
  TeamProjectPayment,
} from '../types';
import { normalizeClient } from './clients';
import { normalizeProject, ProjectRow } from './projectMappers';
import { normalizeTeamMember } from './teamMembers';
import { normalizeTeamPaymentRecord } from './teamPaymentRecords';
import { normalizeTeamProjectPayment } from './teamProjectPayments';
import { publicNamePatternsFromSlug } from '../utils/publicRouting';

export interface FreelancerPortalData {
  member: TeamMember | null;
  projects: Project[];
  clients: Client[];
  teamProjectPayments: TeamProjectPayment[];
  teamPaymentRecords: TeamPaymentRecord[];
}

const EMPTY_DATA: FreelancerPortalData = {
  member: null,
  projects: [],
  clients: [],
  teamProjectPayments: [],
  teamPaymentRecords: [],
};

function asArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

/**
 * Tautan portal bersifat publik, jadi datanya diambil lewat RPC security
 * definer yang hanya mengembalikan milik freelancer bersangkutan.
 */
export async function getFreelancerPortalData(accessId: string): Promise<FreelancerPortalData> {
  const cleanId = accessId.trim();
  if (!cleanId) return EMPTY_DATA;

  const { data, error } = await supabase.rpc('public_get_freelancer_portal_data', {
    p_access: cleanId,
    p_patterns: publicNamePatternsFromSlug(cleanId) ?? [],
  });
  if (error) throw error;
  if (!data || typeof data !== 'object') return EMPTY_DATA;

  const payload = data as Record<string, unknown>;
  const member = payload.member ? normalizeTeamMember(payload.member) : null;
  if (!member) return EMPTY_DATA;

  return {
    member,
    projects: asArray(payload.projects).map(row => normalizeProject(row as ProjectRow)),
    clients: asArray(payload.clients).map(row => normalizeClient(row)),
    teamProjectPayments: asArray(payload.teamProjectPayments).map(row => normalizeTeamProjectPayment(row)),
    teamPaymentRecords: asArray(payload.teamPaymentRecords).map(row => normalizeTeamPaymentRecord(row)),
  };
}
