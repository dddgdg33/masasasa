import { useEffect, useMemo, useState } from 'react';
import { Client, Project, Transaction } from '../../../types';
import { getClientByPortalAccessId } from '../../../services/clients';
import { listProjectsByClientId } from '../../../services/projects';
import { normalizeTransaction } from '../../../services/transactions';
import { supabase } from '../../../lib/supabaseClient';
import { toPublicNameSlug } from '../../../utils/publicRouting';
import { PortalViewingDocument } from '../components/portal/portalUtils';

interface UseClientPortalParams {
  accessId: string;
  clients: Client[];
  projects: Project[];
}

export function useClientPortal({ accessId, clients, projects }: UseClientPortalParams) {
  const [fetchedClient, setFetchedClient] = useState<Client | null>(null);
  const [fetchedProjects, setFetchedProjects] = useState<Project[]>([]);
  const [fetchedTransactions, setFetchedTransactions] = useState<Transaction[]>([]);
  const [isFetchingDirect, setIsFetchingDirect] = useState(false);
  const [hasAttemptedDirectFetch, setHasAttemptedDirectFetch] = useState(false);

  const client = useMemo(() => {
    const matches = (clients || []).filter(
      c => c.portalAccessId === accessId || c.id === accessId || c.name === accessId || toPublicNameSlug(c.name) === accessId,
    );
    const fromProps = matches.length === 1 ? matches[0] : null;
    return fromProps || fetchedClient;
  }, [clients, accessId, fetchedClient]);

  useEffect(() => {
    if (!accessId) return;
    const matchesInProps = (clients || []).filter(
      c => c.portalAccessId === accessId || c.id === accessId || c.name === accessId || toPublicNameSlug(c.name) === accessId,
    );
    const existsInProps = matchesInProps.length === 1;
    if (!existsInProps && !client) {
      let active = true;
      setIsFetchingDirect(true);
      getClientByPortalAccessId(accessId)
        .then(c => {
          if (!active) return;
          setFetchedClient(c);
          if (c?.id) {
            void listProjectsByClientId(c.id).then(prjs => {
              if (active) setFetchedProjects(prjs || []);
            });
          }
        })
        .catch(err => console.warn('[ClientPortal] Direct fetch error:', err))
        .finally(() => {
          if (active) {
            setIsFetchingDirect(false);
            setHasAttemptedDirectFetch(true);
          }
        });
      return () => {
        active = false;
      };
    } else if (client && fetchedProjects.length === 0) {
      const hasInProps = (projects || []).some(p => p.clientId === client.id);
      if (!hasInProps) {
        void listProjectsByClientId(client.id).then(prjs => setFetchedProjects(prjs || []));
      }
    }
  }, [accessId, clients, client, projects, fetchedProjects.length]);

  const isVendorClient = client?.clientType === 'Vendor';

  const clientProjects = useMemo(() => {
    const pool = projects && projects.length > 0 ? projects : fetchedProjects;
    const filtered = (pool || []).filter(p => p.clientId === client?.id);
    return filtered.length > 0
      ? filtered.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      : (fetchedProjects || []);
  }, [projects, fetchedProjects, client]);

  const projectIdsKey = useMemo(() => clientProjects.map(p => p.id).filter(Boolean).sort().join(','), [clientProjects]);

  // Transaksi portal diambil lewat RPC (anon tidak punya akses tabel transactions).
  useEffect(() => {
    if (!projectIdsKey) {
      setFetchedTransactions([]);
      return;
    }
    let active = true;
    void (async () => {
      try {
        const { data, error } = await supabase.rpc('public_list_transactions_by_projects', { p_project_ids: projectIdsKey.split(',') });
        if (!active || error) return;
        setFetchedTransactions(((data || []) as any[]).map(normalizeTransaction));
      } catch (err) {
        console.warn('[ClientPortal] transactions fetch error:', err);
      }
    })();
    return () => {
      active = false;
    };
  }, [projectIdsKey]);

  const portalTransactions = fetchedTransactions.length > 0 ? fetchedTransactions : [];

  const [viewingDocument, setViewingDocument] = useState<PortalViewingDocument | null>(null);
  const [activeTab, setActiveTab] = useState<string>(isVendorClient ? 'proyek' : 'beranda');

  const tabs = [
    ...(!isVendorClient ? [{ key: 'beranda', label: 'Beranda', active: 'tab-active-mono' }] : []),
    { key: 'proyek', label: 'Acara Saya', active: 'tab-active-mono' },
    { key: 'meeting', label: 'Jadwal Meeting', active: 'tab-active-mono' },
    { key: 'dokumen', label: 'Link File', active: 'tab-active-mono' },
    ...(!isVendorClient ? [{ key: 'keuangan', label: 'Invoice', active: 'tab-active-mono' }] : []),
    ...(!isVendorClient ? [{ key: 'syarat-paket', label: 'Syarat & Ketentuan', active: 'tab-active-mono' }] : []),
    ...(!isVendorClient ? [{ key: 'workflow', label: 'Workflow', active: 'tab-active-mono' }] : []),
    { key: 'testimoni', label: 'Testimoni', active: 'tab-active-mono' },
  ];

  return {
    client,
    isVendorClient,
    clientProjects,
    portalTransactions,
    isFetchingDirect,
    hasAttemptedDirectFetch,
    viewingDocument,
    setViewingDocument,
    activeTab,
    setActiveTab,
    tabs,
  };
}
