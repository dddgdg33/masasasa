import React, { useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  Card,
  FinancialPocket,
  NavigationAction,
  Profile,
  Project,
  TeamMember,
  TeamPaymentRecord,
  TeamProjectPayment,
  Transaction,
} from '../../types';
import {
  useTeamMembersQuery,
  useTeamHonorPaymentsQuery,
  useTeamPaymentRecordsQuery,
} from '../../hooks/queries';
import { updateTeamPaymentRecord } from '../../services/teamPaymentRecords';
import { LoadingState } from '../../shared/ui/LoadingState';
import TeamWorkspace from '../../features/team/components/TeamWorkspace';

interface TeamPageProps {
  projects: Project[];
  setProjects: React.Dispatch<React.SetStateAction<Project[]>>;
  transactions: Transaction[];
  setTransactions: React.Dispatch<React.SetStateAction<Transaction[]>>;
  cards: Card[];
  setCards: React.Dispatch<React.SetStateAction<Card[]>>;
  pockets: FinancialPocket[];
  setPockets: React.Dispatch<React.SetStateAction<FinancialPocket[]>>;
  profile: Profile;
  showNotification: (message: string, duration?: number) => void;
  initialAction: NavigationAction | null;
  setInitialAction: React.Dispatch<React.SetStateAction<NavigationAction | null>>;
  totals: any;
}

export default function TeamPage({
  projects,
  setProjects,
  transactions,
  setTransactions,
  cards,
  setCards,
  pockets,
  setPockets,
  profile,
  showNotification,
  initialAction,
  setInitialAction,
  totals,
}: TeamPageProps) {
  const queryClient = useQueryClient();
  const membersQuery = useTeamMembersQuery();
  const paymentsQuery = useTeamHonorPaymentsQuery();
  const recordsQuery = useTeamPaymentRecordsQuery();

  const setTeamMembers = useCallback(
    (value: React.SetStateAction<TeamMember[]>) => {
      queryClient.setQueryData<TeamMember[]>(['teamMembers'], current =>
        typeof value === 'function' ? value(current ?? []) : value,
      );
    },
    [queryClient],
  );

  const setTeamProjectPayments = useCallback(
    (value: React.SetStateAction<TeamProjectPayment[]>) => {
      queryClient.setQueryData<TeamProjectPayment[]>(['teamProjectPayments', 'all'], current =>
        typeof value === 'function' ? value(current ?? []) : value,
      );
    },
    [queryClient],
  );

  const setTeamPaymentRecords = useCallback(
    (value: React.SetStateAction<TeamPaymentRecord[]>) => {
      queryClient.setQueryData<TeamPaymentRecord[]>(['teamPaymentRecords'], current =>
        typeof value === 'function' ? value(current ?? []) : value,
      );
    },
    [queryClient],
  );

  const handleSignPaymentRecord = useCallback(
    async (recordId: string, signatureDataUrl: string) => {
      try {
        const updated = await updateTeamPaymentRecord(recordId, { vendorSignature: signatureDataUrl });
        setTeamPaymentRecords(previous => previous.map(record => (record.id === recordId ? updated : record)));
      } catch (error) {
        console.error('[TeamPage] Failed to save signature:', error);
        showNotification('Gagal menyimpan tanda tangan slip.');
      }
    },
    [setTeamPaymentRecords, showNotification],
  );

  if (membersQuery.isLoading || paymentsQuery.isLoading || recordsQuery.isLoading) {
    return <LoadingState message="Memuat data tim..." />;
  }

  if (membersQuery.isError || paymentsQuery.isError || recordsQuery.isError) {
    return (
      <div className="rounded-xl border border-brand-border bg-brand-surface p-6 text-sm text-brand-text-secondary">
        Gagal memuat data tim. Periksa koneksi lalu muat ulang halaman.
      </div>
    );
  }

  return (
    <TeamWorkspace
      teamMembers={membersQuery.data ?? []}
      setTeamMembers={setTeamMembers}
      teamProjectPayments={paymentsQuery.data ?? []}
      setTeamProjectPayments={setTeamProjectPayments}
      teamPaymentRecords={recordsQuery.data ?? []}
      setTeamPaymentRecords={setTeamPaymentRecords}
      transactions={transactions}
      setTransactions={setTransactions}
      userProfile={profile}
      showNotification={showNotification}
      initialAction={initialAction}
      setInitialAction={setInitialAction}
      projects={projects}
      setProjects={setProjects}
      pockets={pockets}
      setPockets={setPockets}
      cards={cards}
      setCards={setCards}
      onSignPaymentRecord={handleSignPaymentRecord}
      totals={totals}
    />
  );
}
