import supabase from '../lib/supabaseClient';
import { AssignedTeamMember } from '../types';

const TABLE = 'project_team_assignments';

export function normalizeProjectTeamAssignment(row: any): AssignedTeamMember {
  return {
    memberId: row.member_id,
    name: row.member_name,
    role: row.member_role,
    fee: Number(row.fee || 0),
    subJob: row.sub_job ?? undefined,
  };
}

export async function listProjectTeamAssignments(projectId: string): Promise<AssignedTeamMember[]> {
  const { data, error } = await supabase
    .from(TABLE)
    .select('member_id, member_name, member_role, fee, sub_job')
    .eq('project_id', projectId)
    .order('member_name');
  if (error) throw error;
  return (data || []).map(normalizeProjectTeamAssignment);
}

export async function upsertProjectTeamAssignment(projectId: string, member: AssignedTeamMember): Promise<void> {
  const { error } = await supabase.from(TABLE).upsert({
    project_id: projectId,
    member_id: member.memberId,
    member_name: member.name,
    member_role: member.role,
    fee: member.fee,
    sub_job: member.subJob ?? null,
  }, { onConflict: 'project_id,member_id' });
  if (error) throw error;
}

export async function deleteProjectTeamAssignment(projectId: string, memberId: string): Promise<void> {
  const { error } = await supabase
    .from(TABLE)
    .delete()
    .eq('project_id', projectId)
    .eq('member_id', memberId);
  if (error) throw error;
}
