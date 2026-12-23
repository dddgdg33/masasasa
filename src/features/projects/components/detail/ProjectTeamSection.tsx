import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Plus, Trash2, Users, Wallet } from 'lucide-react';
import {
  AssignedTeamMember,
  Card,
  CardType,
  FinancialPocket,
  PocketType,
  Project,
  TeamMember,
  TeamPaymentRecord,
  TeamProjectPayment,
  Transaction,
  TransactionType,
} from '../../../../types';
import { listTeamMembers } from '../../../../services/teamMembers';
import { createTransaction } from '../../../../services/transactions';
import { updatePocket } from '../../../../services/pockets';
import {
  deleteProjectTeamAssignment,
  listProjectTeamAssignments,
  upsertProjectTeamAssignment,
} from '../../../../services/projectTeamAssignments';
import {
  deleteTeamPayment,
  listTeamPaymentsByProject,
  markTeamPaymentStatus,
  teamProjectPaymentService,
  updateTeamPaymentFee,
} from '../../../../services/teamProjectPayments';
import { createTeamPaymentRecord, listTeamPaymentRecords } from '../../../../services/teamPaymentRecords';
import { confirmDialog } from '../../../../shared/ui/ConfirmDialog';
import { formatCurrency } from '../../../../utils/formatters';
import { SectionHeading, detailInputCls, detailLabelCls } from './detailShared';

interface ProjectTeamSectionProps {
  project: Project;
  showNotification: (message: string) => void;
  setTransactions: React.Dispatch<React.SetStateAction<Transaction[]>>;
  setProjects: React.Dispatch<React.SetStateAction<Project[]>>;
  cards: Card[];
  setCards: React.Dispatch<React.SetStateAction<Card[]>>;
  pockets: FinancialPocket[];
  setPockets: React.Dispatch<React.SetStateAction<FinancialPocket[]>>;
}

const todayIso = () => new Date().toISOString().slice(0, 10);

const formatShortDate = (value?: string) =>
  value ? new Date(value).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '-';

export const ProjectTeamSection: React.FC<ProjectTeamSectionProps> = ({
  project,
  showNotification,
  setTransactions,
  setProjects,
  cards,
  setCards,
  pockets,
  setPockets,
}) => {
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [assignments, setAssignments] = useState<AssignedTeamMember[]>([]);
  const [payments, setPayments] = useState<TeamProjectPayment[]>([]);
  const [records, setRecords] = useState<TeamPaymentRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [busyMemberId, setBusyMemberId] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [form, setForm] = useState({ memberId: '', role: '', fee: '', subJob: '' });
  const [editingMemberId, setEditingMemberId] = useState<string | null>(null);
  const [editFee, setEditFee] = useState('');
  const [payingMemberId, setPayingMemberId] = useState<string | null>(null);
  const [fundingSourceId, setFundingSourceId] = useState('');

  const load = useCallback(async () => {
    setIsLoading(true);
    try {
      const [memberList, assignmentList, paymentList, recordList] = await Promise.all([
        listTeamMembers({ limit: 100 }),
        listProjectTeamAssignments(project.id),
        listTeamPaymentsByProject(project.id),
        listTeamPaymentRecords(),
      ]);
      setMembers(memberList);
      setAssignments(assignmentList);
      setPayments(paymentList);
      setRecords(recordList);
    } catch (error) {
      console.error('[ProjectTeam] Failed to load project team:', error);
      showNotification('Gagal memuat data tim acara. Coba lagi.');
    } finally {
      setIsLoading(false);
    }
  }, [project.id, showNotification]);

  useEffect(() => {
    void load();
  }, [load]);

  const paymentByMember = useMemo(() => {
    const map = new Map<string, TeamProjectPayment>();
    for (const payment of payments) {
      if (payment.teamMemberId && !map.has(payment.teamMemberId)) map.set(payment.teamMemberId, payment);
    }
    return map;
  }, [payments]);

  const totals = useMemo(() => {
    const totalFee = assignments.reduce((sum, item) => sum + (Number(item.fee) || 0), 0);
    const totalPaid = payments
      .filter(payment => payment.status === 'Paid')
      .reduce((sum, payment) => sum + (Number(payment.fee) || 0), 0);
    return { totalFee, totalPaid, remaining: Math.max(0, totalFee - totalPaid) };
  }, [assignments, payments]);

  const availableMembers = members.filter(member => !assignments.some(item => item.memberId === member.id));
  const selectedMember = members.find(member => member.id === form.memberId) ?? null;

  const handleMemberChange = (memberId: string) => {
    const member = members.find(item => item.id === memberId);
    setForm(current => ({
      ...current,
      memberId,
      role: current.role || member?.role || '',
      fee: current.fee || (member?.standardFee ? String(member.standardFee) : ''),
    }));
  };

  const ensurePaymentRow = async (member: TeamMember, fee: number) => {
    const existing = paymentByMember.get(member.id);
    if (existing) {
      if (existing.fee !== fee && existing.status !== 'Paid') {
        await updateTeamPaymentFee(existing.id, fee, existing.status);
      }
      return;
    }
    await teamProjectPaymentService.add({
      id: crypto.randomUUID(),
      projectId: project.id,
      teamMemberId: member.id,
      teamMemberName: member.name,
      date: project.date || todayIso(),
      status: 'Unpaid',
      fee,
    });
  };

  const handleAddMember = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!selectedMember) {
      showNotification('Pilih anggota tim terlebih dahulu.');
      return;
    }
    const fee = Number(form.fee) || selectedMember.standardFee || 0;
    const role = form.role.trim() || selectedMember.role;
    const subJob = form.subJob.trim() || undefined;
    setIsAdding(true);
    try {
      await upsertProjectTeamAssignment(project.id, {
        memberId: selectedMember.id,
        name: selectedMember.name,
        role,
        fee,
        subJob,
      });
      await ensurePaymentRow(selectedMember, fee);
      setForm({ memberId: '', role: '', fee: '', subJob: '' });
      await load();
      // Sinkronkan state proyek global agar tab Acara di halaman Tim langsung terisi.
      setProjects(prev => prev.map(p => p.id === project.id
        ? {
            ...p,
            team: [
              ...(p.team || []).filter(member => member.memberId !== selectedMember.id),
              { memberId: selectedMember.id, name: selectedMember.name, role, fee, subJob },
            ],
          }
        : p));
      showNotification(`${selectedMember.name} ditambahkan ke tim acara.`);
    } catch (error) {
      console.error('[ProjectTeam] Failed to add member:', error);
      showNotification('Gagal menambahkan anggota tim. Coba lagi.');
    } finally {
      setIsAdding(false);
    }
  };

  const handleSaveFee = async (assignment: AssignedTeamMember) => {
    const fee = Number(editFee);
    if (!Number.isFinite(fee) || fee < 0) {
      showNotification('Fee harus berupa angka yang valid.');
      return;
    }
    setBusyMemberId(assignment.memberId);
    try {
      await upsertProjectTeamAssignment(project.id, { ...assignment, fee });
      const payment = paymentByMember.get(assignment.memberId);
      if (payment) await updateTeamPaymentFee(payment.id, fee, payment.status);
      setEditingMemberId(null);
      await load();
      setProjects(prev => prev.map(p => p.id === project.id
        ? { ...p, team: (p.team || []).map(member => member.memberId === assignment.memberId ? { ...member, fee } : member) }
        : p));
      showNotification('Fee tim diperbarui.');
    } catch (error) {
      console.error('[ProjectTeam] Failed to update fee:', error);
      showNotification('Gagal memperbarui fee. Coba lagi.');
    } finally {
      setBusyMemberId(null);
    }
  };

  const handleStartPayment = (assignment: AssignedTeamMember, fee: number) => {
    const budgetPocket = pockets.find(pocket => pocket.type === PocketType.EXPENSE);
    setFundingSourceId(budgetPocket && budgetPocket.amount >= fee ? `pocket-${budgetPocket.id}` : '');
    setPayingMemberId(assignment.memberId);
  };

  const handleCancelPayment = () => {
    setPayingMemberId(null);
    setFundingSourceId('');
  };

  const handleConfirmMarkPaid = async (assignment: AssignedTeamMember) => {
    const payment = paymentByMember.get(assignment.memberId);
    if (!payment || payment.status === 'Paid') return;

    const amount = Number(payment.fee) || 0;
    let method: Transaction['method'] = 'Transfer Bank';
    let cardId: string | undefined;
    let pocketId: string | undefined;
    let pocketToDebit: FinancialPocket | undefined;

    if (fundingSourceId.startsWith('card-')) {
      cardId = fundingSourceId.slice('card-'.length);
      const card = cards.find(item => item.id === cardId);
      if (!card || card.balance < amount) {
        showNotification(`Saldo ${card ? card.bankName : 'kartu'} tidak mencukupi.`);
        return;
      }
      method = card.cardType === CardType.TUNAI ? 'Tunai' : 'Kartu';
    } else if (fundingSourceId.startsWith('pocket-')) {
      pocketId = fundingSourceId.slice('pocket-'.length);
      pocketToDebit = pockets.find(item => item.id === pocketId);
      if (!pocketToDebit || pocketToDebit.amount < amount) {
        showNotification(`Saldo kantong ${pocketToDebit ? pocketToDebit.name : ''} tidak mencukupi.`);
        return;
      }
      cardId = pocketToDebit.sourceCardId;
      if (cardId) {
        const sourceCard = cards.find(item => item.id === cardId);
        if (!sourceCard || sourceCard.balance < amount) {
          showNotification('Saldo kartu sumber kantong ini tidak mencukupi.');
          return;
        }
      }
      method = 'Sistem';
    } else {
      showNotification('Pilih sumber dana terlebih dahulu.');
      return;
    }

    setBusyMemberId(assignment.memberId);
    try {
      try {
        await markTeamPaymentStatus(payment.id, 'Paid');
      } catch (error) {
        console.error('[ProjectTeam] Failed to mark payment as paid:', error);
        showNotification('Gagal memperbarui status pembayaran tim. Coba lagi.');
        return;
      }

      let recordedExpense: Transaction;
      try {
        // Pencatatan pengeluaran: saldo kartu yang tertaut dipotong otomatis oleh createTransaction.
        recordedExpense = await createTransaction({
          date: todayIso(),
          description: `Gaji Tim / Vendor - ${assignment.name}`,
          amount,
          type: TransactionType.EXPENSE,
          projectId: project.id,
          category: 'Gaji Tim / Vendor',
          method,
          pocketId,
          cardId,
        });
      } catch (error) {
        console.error('[ProjectTeam] Failed to record team expense:', error);
        try {
          await markTeamPaymentStatus(payment.id, 'Unpaid');
        } catch (rollbackError) {
          console.error('[ProjectTeam] Failed to roll back payment status:', rollbackError);
        }
        showNotification('Pengeluaran tim gagal dicatat. Status fee dikembalikan; belum ada slip dibuat.');
        return;
      }

      setTransactions(prev => [recordedExpense, ...prev.filter(item => item.id !== recordedExpense.id)]);
      if (cardId) {
        setCards(prev => prev.map(card => (card.id === cardId ? { ...card, balance: card.balance - amount } : card)));
      }
      if (pocketToDebit && pocketId) {
        try {
          await updatePocket(pocketId, { amount: pocketToDebit.amount - amount });
          setPockets(prev => prev.map(pocket => (pocket.id === pocketId ? { ...pocket, amount: pocket.amount - amount } : pocket)));
        } catch (error) {
          console.error('[ProjectTeam] Failed to update pocket balance:', error);
          showNotification('Pengeluaran tercatat, tetapi saldo kantong gagal diperbarui.');
        }
      }

      try {
        await createTeamPaymentRecord({
          recordNumber: `TF-${todayIso().replace(/-/g, '')}-${payment.id.slice(0, 4).toUpperCase()}`,
          teamMemberId: payment.teamMemberId,
          date: todayIso(),
          projectPaymentIds: [payment.id],
          totalAmount: payment.fee,
        });
      } catch (error) {
        console.error('[ProjectTeam] Failed to persist payment slip:', error);
      }

      await load();
      handleCancelPayment();
      showNotification(`${assignment.name} ditandai lunas dan tercatat sebagai pengeluaran acara.`);
    } finally {
      setBusyMemberId(null);
    }
  };

  const handleRemove = async (assignment: AssignedTeamMember) => {
    if (!(await confirmDialog(`Hapus ${assignment.name} dari tim acara ini?`))) return;
    setBusyMemberId(assignment.memberId);
    try {
      const payment = paymentByMember.get(assignment.memberId);
      if (payment && payment.status !== 'Paid') {
        await deleteTeamPayment(payment.id);
      }
      await deleteProjectTeamAssignment(project.id, assignment.memberId);
      await load();
      setProjects(prev => prev.map(p => p.id === project.id
        ? { ...p, team: (p.team || []).filter(member => member.memberId !== assignment.memberId) }
        : p));
      showNotification(`${assignment.name} dihapus dari tim acara.`);
    } catch (error) {
      console.error('[ProjectTeam] Failed to remove member:', error);
      showNotification('Gagal menghapus anggota tim. Coba lagi.');
    } finally {
      setBusyMemberId(null);
    }
  };

  return (
    <section className="space-y-4">
      <SectionHeading title="Tim Acara" />

      <div className="rounded-2xl border border-slate-200/70 bg-white p-4">
        <div className="mb-3 flex items-center gap-2">
          <Users className="h-4 w-4 text-brand-accent" aria-hidden="true" />
          <p className="text-xs font-bold text-[#2A3547]">Tugaskan anggota tim ke acara ini</p>
        </div>
        <form onSubmit={handleAddMember} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="project-team-member" className={detailLabelCls}>Anggota Tim</label>
            <select
              id="project-team-member"
              value={form.memberId}
              onChange={event => handleMemberChange(event.target.value)}
              className={detailInputCls}
            >
              <option value="">Pilih anggota...</option>
              {availableMembers.map(member => (
                <option key={member.id} value={member.id}>
                  {member.name}{member.role ? ` (${member.role})` : ''}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="project-team-role" className={detailLabelCls}>Peran di Acara</label>
            <input
              id="project-team-role"
              type="text"
              value={form.role}
              onChange={event => setForm(current => ({ ...current, role: event.target.value }))}
              placeholder="Contoh: Fotografer"
              className={detailInputCls}
            />
          </div>
          <div>
            <label htmlFor="project-team-fee" className={detailLabelCls}>Fee</label>
            <input
              id="project-team-fee"
              type="number"
              min="0"
              step="1000"
              value={form.fee}
              onChange={event => setForm(current => ({ ...current, fee: event.target.value }))}
              placeholder="0"
              className={detailInputCls}
            />
          </div>
          <div>
            <label htmlFor="project-team-subjob" className={detailLabelCls}>Sub Pekerjaan (opsional)</label>
            <input
              id="project-team-subjob"
              type="text"
              value={form.subJob}
              onChange={event => setForm(current => ({ ...current, subJob: event.target.value }))}
              placeholder="Contoh: Foto prewedding"
              className={detailInputCls}
            />
          </div>
          <div className="sm:col-span-2 flex justify-end">
            <button
              type="submit"
              disabled={isAdding || !form.memberId}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-brand-accent px-4 text-xs font-bold text-white transition-colors hover:bg-brand-accent-hover disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              {isAdding ? 'Menyimpan...' : 'Tambah ke Tim'}
            </button>
          </div>
        </form>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {[
          { label: 'Total Fee', value: totals.totalFee },
          { label: 'Dibayar', value: totals.totalPaid },
          { label: 'Sisa', value: totals.remaining },
        ].map(item => (
          <div key={item.label} className="rounded-xl border border-slate-200/70 bg-[#F8FAFC] px-3 py-2.5">
            <p className="text-[9px] font-bold uppercase tracking-wider text-[#5A6A85]">{item.label}</p>
            <p className="mt-0.5 text-xs font-extrabold text-[#2A3547] sm:text-sm">{formatCurrency(item.value)}</p>
          </div>
        ))}
      </div>

      {isLoading ? (
        <p className="rounded-xl bg-[#F8FAFC] px-3 py-4 text-center text-xs text-[#5A6A85]">Memuat tim acara...</p>
      ) : assignments.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-8 text-center">
          <Wallet className="mx-auto h-6 w-6 text-slate-400" aria-hidden="true" />
          <p className="mt-2 text-sm font-bold text-[#2A3547]">Belum ada tim di acara ini</p>
          <p className="mt-0.5 text-xs text-[#5A6A85]">Pilih anggota di atas untuk mencatat fee dan pembayarannya.</p>
        </div>
      ) : (
        <ul className="space-y-2">
          {assignments.map(assignment => {
            const payment = paymentByMember.get(assignment.memberId);
            const isPaid = payment?.status === 'Paid';
            const slip = payment ? records.find(record => record.projectPaymentIds.includes(payment.id)) : undefined;
            const isBusy = busyMemberId === assignment.memberId;
            return (
              <li key={assignment.memberId} className="rounded-2xl border border-slate-200/70 bg-white p-3.5">
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-accent/10 text-xs font-black text-brand-accent">
                    {assignment.name.charAt(0).toUpperCase()}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-[#2A3547]">{assignment.name}</p>
                    <p className="truncate text-[11px] text-[#5A6A85]">
                      {assignment.role}{assignment.subJob ? ` · ${assignment.subJob}` : ''}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-xs font-extrabold text-[#2A3547]">{formatCurrency(assignment.fee)}</p>
                    <span className={`mt-0.5 inline-flex rounded-full px-2 py-0.5 text-[9px] font-bold ${isPaid ? 'bg-emerald-50 text-emerald-700' : payment ? 'bg-amber-50 text-amber-700' : 'bg-slate-100 text-slate-600'}`}>
                      {isPaid ? 'Lunas' : payment ? 'Belum dibayar' : 'Belum ditagih'}
                    </span>
                  </div>
                </div>

                {slip && (
                  <p className="mt-2 text-[10px] text-[#5A6A85]">
                    Slip {slip.recordNumber} · {formatShortDate(slip.date)}
                  </p>
                )}

                <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-2.5">
                  {editingMemberId === assignment.memberId ? (
                    <>
                      <input
                        type="number"
                        min="0"
                        value={editFee}
                        onChange={event => setEditFee(event.target.value)}
                        className="h-9 w-32 rounded-lg border border-slate-200 px-2 text-xs text-[#2A3547] focus:border-brand-accent focus:outline-none"
                        aria-label={`Fee baru untuk ${assignment.name}`}
                      />
                      <button
                        type="button"
                        onClick={() => void handleSaveFee(assignment)}
                        disabled={isBusy}
                        className="h-9 rounded-lg bg-brand-accent px-3 text-[11px] font-bold text-white disabled:opacity-60"
                      >
                        Simpan
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingMemberId(null)}
                        className="h-9 rounded-lg border border-slate-200 px-3 text-[11px] font-bold text-[#5A6A85]"
                      >
                        Batal
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => { setEditingMemberId(assignment.memberId); setEditFee(String(assignment.fee)); }}
                        disabled={isPaid}
                        className="h-9 rounded-lg border border-slate-200 px-3 text-[11px] font-bold text-[#5A6A85] transition-colors hover:text-[#2A3547] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Ubah Fee
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStartPayment(assignment, payment?.fee ?? assignment.fee)}
                        disabled={isBusy || isPaid || !payment}
                        className="inline-flex h-9 items-center gap-1 rounded-lg bg-emerald-600 px-3 text-[11px] font-bold text-white transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        {isPaid ? 'Sudah Dibayar' : 'Tandai Lunas'}
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleRemove(assignment)}
                        disabled={isBusy}
                        className="ml-auto inline-flex h-9 items-center gap-1 rounded-lg border border-red-200 px-3 text-[11px] font-bold text-red-600 transition-colors hover:bg-red-50 disabled:opacity-60"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Hapus
                      </button>
                    </>
                  )}
                </div>

                {payingMemberId === assignment.memberId && payment && (
                  <div className="mt-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] p-3">
                    <label htmlFor={`team-funding-${assignment.memberId}`} className={detailLabelCls}>
                      Sumber dana · {formatCurrency(payment.fee)}
                    </label>
                    <select
                      id={`team-funding-${assignment.memberId}`}
                      value={fundingSourceId}
                      onChange={event => setFundingSourceId(event.target.value)}
                      className={`${detailInputCls} min-h-11`}
                    >
                      <option value="">Pilih kartu atau kantong...</option>
                      {cards.map(card => (
                        <option key={card.id} value={`card-${card.id}`}>
                          {card.bankName} {card.lastFourDigits} · {formatCurrency(card.balance)}
                        </option>
                      ))}
                      {pockets.map(pocket => (
                        <option key={pocket.id} value={`pocket-${pocket.id}`}>
                          {pocket.name} · {formatCurrency(pocket.amount)}
                        </option>
                      ))}
                    </select>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => void handleConfirmMarkPaid(assignment)}
                        disabled={isBusy || !fundingSourceId}
                        className="inline-flex min-h-11 items-center gap-1 rounded-lg bg-emerald-600 px-3.5 text-[11px] font-bold text-white transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        {isBusy ? 'Menyimpan...' : 'Konfirmasi Lunas'}
                      </button>
                      <button
                        type="button"
                        onClick={handleCancelPayment}
                        disabled={isBusy}
                        className="min-h-11 rounded-lg border border-slate-200 bg-white px-3.5 text-[11px] font-bold text-[#5A6A85] transition-colors hover:text-[#2A3547] disabled:opacity-60"
                      >
                        Batal
                      </button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
};
