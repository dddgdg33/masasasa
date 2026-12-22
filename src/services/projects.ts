import supabase, { isAnonSession } from '../lib/supabaseClient';
import { Project, AddOn, AssignedTeamMember } from '../types';
import { publicNamePatternsFromSlug } from '../utils/publicRouting';
import { uploadImageDataUrl, VENDOR_ASSETS_BUCKET } from './storage';
import {
  normalizeProject,
  type CreateProjectInput,
  type UpdateProjectInput,
  type ProjectRow,
  type SanitizableProjectInput,
  validateProjectData,
  sanitizeProjectData,
} from './projectMappers';

export {
  
  
  sanitizeProjectData,
  type CreateProjectInput,
  type UpdateProjectInput,
  
};

const PROJECTS = 'projects';
const PROJECT_ADD_ONS = 'project_add_ons';
const PROJECT_TEAM_ASSIGNMENTS = 'project_team_assignments';
const ADD_ONS = 'add_ons';
const PACKAGES = 'packages';

async function listProjects(options: { limit?: number; offset?: number } = {}): Promise<Project[]> {
  const limit = Math.min(100, options.limit || 50); // Default 50, max 100
  const offset = options.offset || 0;

  const { data, error } = await supabase
    .from(PROJECTS)
    .select('*')
    .order('date', { ascending: false })
    .order('id', { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) throw error;
  return (data || []).map(normalizeProject);
}

export async function listProjectsPaginated(
  page: number = 1,
  limit: number = 10,
  searchQuery?: string,
  filters?: {
    status?: string;
    clientId?: string;
    projectType?: string;
    dateFrom?: string;
    dateTo?: string;
    statusGroup?: 'active' | 'completed';
    sortDir?: 'asc' | 'desc';
  }
): Promise<{
  projects: Project[];
  total: number;
  hasMore: boolean;
}> {
  const pageSize = [10, 20, 50].includes(limit) ? limit : 10;
  const safePage = Math.max(1, Math.floor(page) || 1);
  const offset = (safePage - 1) * pageSize;

  // Build query with search and filters
  let query = supabase.from(PROJECTS).select('*', { count: 'exact' });

  // Apply search
  if (searchQuery && searchQuery.trim()) {
    const searchTerm = `%${searchQuery.trim()}%`;
    query = query.or(`project_name.ilike.${searchTerm},client_name.ilike.${searchTerm},location.ilike.${searchTerm}`);
  }

  // Apply filters
  if (filters?.status) {
    query = query.eq('status', filters.status);
  }
  if (filters?.statusGroup === 'active') query = query.not('status', 'in', '(Selesai,Dibatalkan)');
  if (filters?.statusGroup === 'completed') query = query.in('status', ['Selesai', 'Dibatalkan']);

  if (filters?.clientId) {
    query = query.eq('client_id', filters.clientId);
  }

  if (filters?.projectType) {
    query = query.eq('project_type', filters.projectType);
  }

  if (filters?.dateFrom) {
    query = query.gte('date', filters.dateFrom);
  }

  if (filters?.dateTo) {
    query = query.lte('date', filters.dateTo);
  }

  // Data and exact count arrive in one request; avoid a second full count scan.
  const ascending = filters?.sortDir === 'asc';
  const { data, error, count } = await query
    .order('date', { ascending })
    .order('id', { ascending })
    .range(offset, offset + pageSize - 1);

  if (error) throw error;

  const projects = (data || []).map(normalizeProject);
  const total = count || 0;

  return {
    projects,
    total,
    hasMore: (safePage * pageSize) < total
  };
}

async function linkProjectAddOns(projectId: string, addOns: Array<{ id?: string; name: string; price?: number }>) {
  const validAddOns = (addOns || []).filter(a => a && a.name && a.name.trim());
  if (validAddOns.length === 0) return;

  const addOnNames = Array.from(new Set(validAddOns.map(a => a.name.trim())));
  const { data: addOnRows, error: addOnErr } = await supabase
    .from(ADD_ONS)
    .select('id, name')
    .in('name', addOnNames);
  if (addOnErr) throw addOnErr;

  const addOnIdByName: Record<string, string> = Object.fromEntries((addOnRows || []).map(r => [r.name, r.id]));

  // Hanya hubungkan add-on yang memang sudah ada di katalog. Item ad-hoc
  // (mis. "Item Custom" pada form pengantin) tidak boleh dibuat otomatis
  // sebagai add-on baru karena akan mengotori daftar Add-On.
  const uniqueAddOnIds = Array.from(new Set(
    validAddOns
      .map(a => addOnIdByName[a.name.trim()])
      .filter(Boolean)
  ));

  const toInsert = uniqueAddOnIds.map(add_on_id => ({ project_id: projectId, add_on_id }));

  if (toInsert.length > 0) {
    const { error: linkErr } = await supabase.from(PROJECT_ADD_ONS).insert(toInsert);
    if (linkErr) throw linkErr;
  }
}

export async function updateProject(projectId: string, input: UpdateProjectInput): Promise<Project> {
  if (input.invoiceSignature?.startsWith('data:image/')) {
    input = {
      ...input,
      invoiceSignature: await uploadImageDataUrl(input.invoiceSignature, 'project-signatures', VENDOR_ASSETS_BUCKET),
    };
  }

  // Resolve package id if packageName provided, preserving explicitly provided packageId if not matched
  let packageId: string | undefined = input.packageId;
  const isUuid = (v?: string) => !!v && /^[0-9a-fA-F-]{36}$/.test(v);
  if (input.packageName && !isUuid(packageId)) {
    const { data: pkg, error: pkgErr } = await supabase
      .from(PACKAGES)
      .select('id')
      .eq('name', input.packageName)
      .maybeSingle();
    if (!pkgErr && pkg?.id) {
      packageId = pkg.id;
    }
  }
  const promoCodeId = input.promoCodeId && isUuid(input.promoCodeId) ? input.promoCodeId : undefined;
  const validClientId = isUuid(input.clientId) ? input.clientId : null;
  const validPackageId = isUuid(packageId) ? packageId : null;

  const payload: Record<string, unknown> = {
    ...(input.projectName !== undefined ? { project_name: input.projectName } : {}),
    ...(input.clientName !== undefined ? { client_name: input.clientName } : {}),
    ...(input.clientId !== undefined ? { client_id: validClientId } : {}),
    ...(input.projectType !== undefined ? { project_type: input.projectType } : {}),
    ...(input.packageName !== undefined ? { package_name: input.packageName } : {}),
    ...(packageId !== undefined ? { package_id: validPackageId } : {}),
    ...(input.additionalPackages !== undefined ? { additional_packages: input.additionalPackages } : {}),
    ...(input.date !== undefined ? { date: input.date || null } : {}),
    ...(input.deadlineDate !== undefined ? { deadline_date: input.deadlineDate || null } : {}),
    ...(input.location !== undefined ? { location: input.location ?? '' } : {}),
    ...(input.status !== undefined ? { status: input.status } : {}),
    ...(input.progress !== undefined ? { progress: input.progress } : {}),
    ...(input.totalCost !== undefined ? { total_cost: input.totalCost } : {}),
    ...(input.amountPaid !== undefined ? { amount_paid: input.amountPaid } : {}),
    ...(input.paymentStatus !== undefined ? { payment_status: input.paymentStatus } : {}),
    ...(input.notes !== undefined ? { notes: input.notes || null } : {}),
    ...(input.accommodation !== undefined ? { accommodation: input.accommodation || null } : {}),
    ...(input.driveLink !== undefined ? { drive_link: input.driveLink || null } : {}),
    ...(input.clientDriveLink !== undefined ? { client_drive_link: input.clientDriveLink || null } : {}),
    ...(input.finalDriveLink !== undefined ? { final_drive_link: input.finalDriveLink || null } : {}),
    ...(input.startTime !== undefined ? { start_time: input.startTime || null } : {}),
    ...(input.endTime !== undefined ? { end_time: input.endTime || null } : {}),
    ...(input.discountAmount !== undefined ? { discount_amount: input.discountAmount } : {}),
    ...(input.printingDetails !== undefined ? { printing_details: input.printingDetails } : {}),
    ...(input.customCosts !== undefined ? { custom_costs: input.customCosts } : {}),
    ...(input.printingCost !== undefined ? { printing_cost: input.printingCost } : {}),
    ...(input.transportCost !== undefined ? { transport_cost: input.transportCost } : {}),
    ...(input.transportPaid !== undefined ? { transport_paid: input.transportPaid } : {}),
    ...(input.transportNote !== undefined ? { transport_note: input.transportNote || null } : {}),
    ...(input.printingCardId !== undefined ? { printing_card_id: input.printingCardId || null } : {}),
    ...(input.transportCardId !== undefined ? { transport_card_id: input.transportCardId || null } : {}),
    ...(input.completedDigitalItems !== undefined ? { completed_digital_items: input.completedDigitalItems } : {}),
    ...(input.dpProofUrl !== undefined ? { dp_proof_url: input.dpProofUrl || null } : {}),
    ...(input.paymentProofs !== undefined ? { payment_proofs: input.paymentProofs } : {}),
    ...(promoCodeId !== undefined ? { promo_code_id: promoCodeId || null } : {}),
    ...(input.shippingDetails !== undefined ? { shipping_details: input.shippingDetails || null } : {}),
    ...(input.activeSubStatuses !== undefined ? { active_sub_statuses: input.activeSubStatuses } : {}),
    ...(input.customSubStatuses !== undefined ? { custom_sub_statuses: input.customSubStatuses } : {}),
    ...(input.confirmedSubStatuses !== undefined ? { confirmed_sub_statuses: input.confirmedSubStatuses } : {}),
    ...(input.clientSubStatusNotes !== undefined ? { client_sub_status_notes: input.clientSubStatusNotes } : {}),
    ...(input.subStatusConfirmationSentAt !== undefined ? { sub_status_confirmation_sent_at: input.subStatusConfirmationSentAt } : {}),
    ...(input.invoiceSignature !== undefined ? { invoice_signature: input.invoiceSignature || null } : {}),
    ...(input.isEditingConfirmedByClient !== undefined ? { is_editing_confirmed_by_client: input.isEditingConfirmedByClient } : {}),
    ...(input.isPrintingConfirmedByClient !== undefined ? { is_printing_confirmed_by_client: input.isPrintingConfirmedByClient } : {}),
    ...(input.isDeliveryConfirmedByClient !== undefined ? { is_delivery_confirmed_by_client: input.isDeliveryConfirmedByClient } : {}),
    ...(input.durationSelection !== undefined && input.durationSelection !== '' ? { duration_selection: input.durationSelection } : {}),
    ...(input.unitPrice !== undefined && input.unitPrice !== null && !Number.isNaN(Number(input.unitPrice)) ? { unit_price: input.unitPrice } : {}),
    ...(input.statusHistory !== undefined ? { status_history: input.statusHistory } : {}),
    ...(input.address !== undefined ? { address: input.address || null } : {}),
    ...(input.googleMapsLink !== undefined ? { google_maps_link: input.googleMapsLink || null } : {}),
    ...(input.sourceLeadId !== undefined ? { source_lead_id: input.sourceLeadId || null } : {}),
    ...(input.bookingStatus !== undefined ? { booking_status: input.bookingStatus } : {}),
  };

  // map duration/unit price if provided
  if (input.durationSelection !== undefined && input.durationSelection !== '') {
    payload.duration_selection = input.durationSelection;
  }
  if (input.unitPrice !== undefined && input.unitPrice !== null && !Number.isNaN(Number(input.unitPrice))) {
    payload.unit_price = input.unitPrice;
  }

  const updateResult = Object.keys(payload).length > 0
    ? await supabase.from(PROJECTS).update(payload).eq('id', projectId).select('*').single()
    : await supabase.from(PROJECTS).select('*').eq('id', projectId).single();
  const { data, error: updateError } = updateResult;
  if (updateError) throw updateError;

  // Sync add-ons
  if (input.addOns) {
    // delete existing links
    const { error: delErr } = await supabase.from(PROJECT_ADD_ONS).delete().eq('project_id', projectId);
    if (delErr) throw delErr;
    await linkProjectAddOns(projectId, input.addOns);
  }

  // The update response already contains the saved row; avoid an extra read.
  const normalized = normalizeProject(data);
  if (input.addOns) {
    normalized.addOns = input.addOns.map(a => ({
      id: a.id || '',
      name: a.name,
      price: Number(a.price || 0),
    }));
  }
  return normalized;
}

export async function deleteProject(projectId: string): Promise<boolean> {
  try {
    // delete joins first to avoid FK issues
    await supabase.from(PROJECT_ADD_ONS).delete().eq('project_id', projectId);
    const { error } = await supabase.from(PROJECTS).delete().eq('id', projectId);
    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error deleting project:', error);
    return false;
  }
}

export async function createProject(input: CreateProjectInput & Partial<UpdateProjectInput>): Promise<Project> {
  // Resolve package_id by package name (optional)
  // Sanitize promo code id: UI may pass local id, ensure UUID or null
  const isUuid = (v?: string) => !!v && /^[0-9a-fA-F-]{36}$/.test(v);
  const promoCodeId = isUuid(input.promoCodeId) ? input.promoCodeId! : null;
  let packageId: string | null = isUuid(input.packageId) ? input.packageId! : null;
  if (input.packageName && !packageId) {
    const { data: pkg, error: packageError } = await supabase
      .from(PACKAGES)
      .select('id')
      .eq('name', input.packageName)
      .maybeSingle();
    if (packageError) throw packageError;
    packageId = pkg?.id ?? null;
  }

  // Build insert row and only include optional columns when provided to avoid PostgREST errors
  const insertRow: Record<string, unknown> = {
    project_name: input.projectName,
    client_name: input.clientName,
    client_id: input.clientId,
    project_type: input.projectType,
    package_name: input.packageName,
    package_id: packageId,
    additional_packages: input.additionalPackages ?? [],
    date: input.date || null,
    deadline_date: input.deadlineDate ?? null,
    location: input.location,
    progress: input.progress ?? 0,
    status: input.status,
    total_cost: input.totalCost,
    amount_paid: input.amountPaid,
    payment_status: input.paymentStatus,
    notes: input.notes ?? null,
    accommodation: input.accommodation ?? null,
    drive_link: input.driveLink ?? null,
    client_drive_link: input.clientDriveLink ?? null,
    final_drive_link: input.finalDriveLink ?? null,
    start_time: input.startTime ?? null,
    end_time: input.endTime ?? null,
    promo_code_id: promoCodeId,
    discount_amount: input.discountAmount ?? null,
    printing_details: input.printingDetails ?? null,
    custom_costs: input.customCosts ?? null,
    printing_cost: input.printingCost ?? null,
    transport_cost: input.transportCost ?? null,
    transport_paid: input.transportPaid ?? false,
    transport_note: input.transportNote ?? null,
    printing_card_id: input.printingCardId ?? null,
    transport_card_id: input.transportCardId ?? null,
    dp_proof_url: input.dpProofUrl ?? null,
    completed_digital_items: input.completedDigitalItems ?? [],
    shipping_details: input.shippingDetails ?? null,
    status_history: input.statusHistory ?? [],
    address: input.address ?? null,
    source_lead_id: input.sourceLeadId ?? null,
  };

  // Only add duration/unit price if explicitly provided by the caller
  if (input.durationSelection !== undefined && input.durationSelection !== '') insertRow.duration_selection = input.durationSelection;
  if (input.unitPrice !== undefined && input.unitPrice !== null && !Number.isNaN(Number(input.unitPrice))) insertRow.unit_price = input.unitPrice;

  // Insert project
  const { data: inserted, error } = await supabase
    .from(PROJECTS)
    .insert([insertRow])
    .select('*')
    .single();
  if (error) throw error;

  const projectId = inserted.id as string;

  // Map add-ons by name to IDs, then insert into project_add_ons
  if (input.addOns && input.addOns.length > 0) {
    await linkProjectAddOns(projectId, input.addOns);
  }

  return normalizeProject(inserted);
}



export async function listProjectsByClientId(clientId: string): Promise<Project[]> {
  if (!clientId) return [];
  if (await isAnonSession()) {
    const { data, error } = await supabase.rpc('public_list_projects_by_client', { p_client_id: clientId });
    if (error) {
      console.warn('[listProjectsByClientId] rpc error:', error);
      return [];
    }
    return (data || []).map((row: any) => normalizeProject(row));
  }
  const { data, error } = await supabase
    .from(PROJECTS)
    .select('*')
    .eq('client_id', clientId)
    .order('date', { ascending: false });
  if (error) {
    console.warn('[listProjectsByClientId] error:', error);
    return [];
  }
  return (data || []).map(row => normalizeProject(row));
}

// Enhanced function to get project with all related data
export async function getProjectWithRelations(
  projectId: string,
): Promise<Project | null> {
  if (await isAnonSession()) {
    const patterns = publicNamePatternsFromSlug(projectId);
    const clientPatterns = patterns ?? [projectId];
    const { data, error } = await supabase.rpc('public_resolve_project', {
      p_id: projectId,
      p_patterns: patterns,
      p_client_patterns: clientPatterns,
    });
    if (error) throw error;
    if (!data?.project) return null;
    const project = normalizeProject(data.project as ProjectRow);
    project.addOns = Array.isArray(data.addOns) ? (data.addOns as AddOn[]) : [];
    return project;
  }

  let data: ProjectRow | null = null;
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(projectId)) {
    const result = await supabase.from(PROJECTS).select('*').eq('id', projectId).maybeSingle();
    if (result.error) throw result.error;
    data = result.data as ProjectRow | null;
  }

  if (!data) {
    const patterns = publicNamePatternsFromSlug(projectId);
    let resolvedProjects: ProjectRow[] | null = null;
    if (patterns === null) {
      const { data: matchingProjects, error: nameError } = await supabase
        .from(PROJECTS)
        .select('*')
        .eq('project_name', projectId)
        .limit(2);
      if (nameError) throw nameError;
      resolvedProjects = matchingProjects as ProjectRow[] | null;
    } else {
      if (patterns.length === 0) return null;
      const matches = new Map<string, ProjectRow>();
      for (const pattern of patterns) {
        const { data: candidates, error: patternError } = await supabase
          .from(PROJECTS)
          .select('*')
          .ilike('project_name', pattern)
          .limit(2);
        if (patternError) throw patternError;
        for (const candidate of (candidates as ProjectRow[] | null) || []) matches.set(candidate.id, candidate);
        if (matches.size > 1) return null;
      }
      resolvedProjects = [...matches.values()];
    }
    if (!resolvedProjects?.length) {
      const clientPatterns = patterns ?? [projectId];
      const clientMatches = new Map<string, ProjectRow>();
      for (const pattern of clientPatterns) {
        const query = supabase.from(PROJECTS).select('*');
        const { data: candidates, error: clientPatternError } = patterns === null
          ? await query.eq('client_name', pattern).limit(2)
          : await query.ilike('client_name', pattern).limit(2);
        if (clientPatternError) throw clientPatternError;
        for (const candidate of (candidates as ProjectRow[] | null) || []) clientMatches.set(candidate.id, candidate);
        if (clientMatches.size > 1) return null;
      }
      resolvedProjects = [...clientMatches.values()];
    }
    if (resolvedProjects?.length !== 1) return null;
    data = resolvedProjects[0];
    projectId = data.id;
  }
  if (!data) return null;

  const project = normalizeProject(data);

  // Fetch add-ons in parallel
  try {
    const addOnsResult = await (async (): Promise<AddOn[]> => {
      try {
        const { data: addOnData, error: addOnError } = await supabase
          .from(PROJECT_ADD_ONS)
          .select(`
            add_ons (
              id,
              name,
              price
            )
          `)
          .eq('project_id', projectId);
        if (addOnError || !addOnData) return [];
        const rows = addOnData as unknown as Array<{ add_ons?: AddOn | AddOn[] | null }>;
        return rows
          .flatMap(item => (Array.isArray(item.add_ons) ? item.add_ons : item.add_ons ? [item.add_ons] : []))
          .filter((addOn): addOn is AddOn => Boolean(addOn));
      } catch (e) {
        console.warn('Failed to fetch add-ons:', e);
        return [];
      }
    })();

    project.addOns = addOnsResult;
  } catch (e) {
    console.error('Unexpected error fetching project relations:', e);
  }

  return project;
}


// Enhanced function to list projects with all related data
export async function listProjectsWithRelations(options: { limit?: number; offset?: number } = {}): Promise<Project[]> {
  const limit = Math.min(100, Math.max(1, Math.floor(options.limit ?? 100)));
  const offset = Math.max(0, Math.floor(options.offset || 0));

  let query = supabase.from(PROJECTS).select('*').order('date', { ascending: false }).order('id', { ascending: false });

  query = query.range(offset, offset + limit - 1);

  const { data, error } = await query;
  if (error) throw error;

  const projects = (data || []).map(normalizeProject);
  const projectIds = projects.map(p => p.id);

  if (projectIds.length === 0) return [];

  // Fetch team assignments so project.team is populated from the real table.
  try {
    const { data: assignmentData, error: assignmentError } = await supabase
      .from(PROJECT_TEAM_ASSIGNMENTS)
      .select('project_id, member_id, member_name, member_role, fee, sub_job')
      .in('project_id', projectIds);

    if (assignmentError) {
      console.warn('Failed to fetch project team assignments:', assignmentError);
    } else {
      const teamsByProject = new Map<string, AssignedTeamMember[]>();
      (assignmentData || []).forEach((row: any) => {
        const projectId = row.project_id;
        if (!projectId) return;
        const team = teamsByProject.get(projectId) || [];
        team.push({
          memberId: String(row.member_id || ''),
          name: String(row.member_name || ''),
          role: String(row.member_role || ''),
          fee: Number(row.fee || 0),
          subJob: typeof row.sub_job === 'string' ? row.sub_job : undefined,
        });
        teamsByProject.set(projectId, team);
      });
      projects.forEach(project => {
        project.team = teamsByProject.get(project.id) || [];
      });
    }
  } catch (e) {
    console.warn('Failed to fetch project team assignments:', e);
  }

  // Fetch add-ons for these projects
  try {
    const { data: addOnData, error: addOnError } = await supabase
      .from(PROJECT_ADD_ONS)
      .select(`
        project_id,
        add_ons (
          id,
          name,
          price
        )
      `)
      .in('project_id', projectIds);

    if (!addOnError && addOnData) {
      const rows = addOnData as unknown as Array<{ project_id: string; add_ons?: AddOn | AddOn[] | null }>;
      const addOnsByProject = rows.reduce((acc, item) => {
        if (!acc[item.project_id]) acc[item.project_id] = [];
        const related = Array.isArray(item.add_ons) ? item.add_ons : item.add_ons ? [item.add_ons] : [];
        acc[item.project_id].push(...related);
        return acc;
      }, {} as Record<string, AddOn[]>);

      projects.forEach(project => {
        project.addOns = addOnsByProject[project.id] || [];
      });
    }
  } catch (e) {
    console.warn('Failed to fetch add-ons:', e);
  }

  return projects;
}

/**
 * Hanya id paket dari proyek terbaru, untuk lencana "Paling Populer" di halaman
 * publik. Jauh lebih ringan daripada memuat seluruh kolom + relasi proyek.
 */
export async function listProjectPackageIds(limit = 5000): Promise<string[]> {
  const { data, error } = await supabase
    .from(PROJECTS)
    .select('package_id')
    .order('date', { ascending: false })
    .range(0, limit - 1);

  if (error) throw error;
  return (data || []).map(row => row.package_id).filter((id: string | null) => Boolean(id));
}



async function getProjectsSummary(): Promise<{ totalCount: number; totalRevenue: number; totalAmountPaid: number }> {
  const { data, count, error } = await supabase
    .from(PROJECTS)
    .select('total_cost, amount_paid', { count: 'exact' });

  if (error) throw error;

  let totalRevenue = 0;
  let totalAmountPaid = 0;
  (data || []).forEach(row => {
    totalRevenue += Number(row.total_cost || 0);
    totalAmountPaid += Number(row.amount_paid || 0);
  });

  return { totalCount: count || 0, totalRevenue, totalAmountPaid };
}

const projectService = {
  list: listProjects,
  get: async (id: string) => {
    const { data, error } = await supabase.from(PROJECTS).select('*').eq('id', id).maybeSingle();
    if (error) throw error;
    return data ? normalizeProject(data) : null;
  },
  add: createProject,
  create: createProject,
  update: updateProject,
  delete: deleteProject,
};
