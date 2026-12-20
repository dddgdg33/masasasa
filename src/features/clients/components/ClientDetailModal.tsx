import React, { lazy, Suspense } from 'react';
import { FileTextIcon, FolderKanbanIcon, HistoryIcon } from '../../../constants';
import {
    AddOn,
    Card,
    Client,
    FinancialPocket,
    NavigationAction,
    Package,
    Profile,
    Project,
    Transaction,
    ViewType,
} from '../../../types';
import { useClientDetailModal } from '../hooks/useClientDetailModal';
import { ClientDetailHeroHeader } from './detail/ClientDetailHeroHeader';
import { ClientDetailInvoiceTab } from './detail/ClientDetailInvoiceTab';
import { ClientDetailPaymentsTab } from './detail/ClientDetailPaymentsTab';
import ManageExpenseTemplatesModal from './ManageExpenseTemplatesModal';
import ManageTemplatesModal from './ManageTemplatesModal';

const ProjectManagement = lazy(() =>
    import('../../../pages/projects/ProjectsPage').then(module => ({ default: module.Projects })),
);

interface ClientDetailModalProps {
    client: Client | null;
    profile: Profile;
    projects: Project[];
    transactions: Transaction[];
    packages: Package[];
    addOns?: AddOn[];
    onClose: () => void;
    onEditClient: (client: Client) => void;
    onDeleteClient: (clientId: string) => void;
    onViewReceipt: (transaction: Transaction) => void;
    onViewInvoice: (project: Project) => void;
    handleNavigation: (view: ViewType, action?: NavigationAction) => void;
    onRecordPayment: (projectId: string, amount: number, destinationCardId: string, proofUrl?: string) => void | Promise<void>;
    cards: Card[];
    onSharePortal: (client: Client) => void;
    onDeleteProject: (projectId: string) => void;
    showNotification: (message: string) => void;
    setProjects: React.Dispatch<React.SetStateAction<Project[]>>;
    setTransactions: React.Dispatch<React.SetStateAction<Transaction[]>>;
    setCards: React.Dispatch<React.SetStateAction<Card[]>>;
    pockets: FinancialPocket[];
    setPockets: React.Dispatch<React.SetStateAction<FinancialPocket[]>>;
}

const ClientDetailModal: React.FC<ClientDetailModalProps> = ({
    client,
    profile,
    projects,
    transactions,
    packages,
    onEditClient,
    onViewReceipt,
    onViewInvoice,
    handleNavigation,
    onRecordPayment,
    cards,
    onSharePortal,
    onDeleteProject,
    showNotification,
    setProjects,
    setTransactions,
    setCards,
    pockets,
    setPockets,
}) => {
    const detail = useClientDetailModal({
        client,
        profile,
        projects,
        transactions,
        packages,
        cards,
        pockets,
        onRecordPayment,
        showNotification,
        setProjects,
        setTransactions,
        setCards,
        setPockets,
    });

    if (!client) return null;

    const totalProjects = detail.clientProjects.length;
    const tabs: { key: 'events' | 'payments' | 'invoice'; label: string; icon: React.ReactNode }[] = [
        { key: 'events', label: `Acara Pernikahan (${totalProjects})`, icon: <FolderKanbanIcon className="w-4 h-4" /> },
        { key: 'payments', label: 'Pembayaran & Transaksi', icon: <HistoryIcon className="w-4 h-4" /> },
        { key: 'invoice', label: `Invoice (${totalProjects})`, icon: <FileTextIcon className="w-4 h-4" /> },
    ];

    return (
        <div className="flex flex-col h-full -mt-1">
            <ClientDetailHeroHeader
                client={client}
                profile={profile}
                onEditClient={onEditClient}
                onSharePortal={onSharePortal}
            />

            <div className="flex gap-1.5 p-1 bg-brand-bg rounded-xl border border-brand-border mb-4">
                {tabs.map(tab => (
                    <button
                        key={tab.key}
                        onClick={() => detail.setActiveTab(tab.key)}
                        className={`flex-1 inline-flex items-center justify-center py-2 px-3 rounded-lg text-xs font-semibold transition-all duration-200 ${
                            detail.activeTab === tab.key
                                ? 'bg-brand-surface text-brand-accent shadow-sm border border-brand-border'
                                : 'text-brand-text-secondary hover:text-brand-text-primary'
                        }`}
                    >
                        <span>{tab.label}</span>
                    </button>
                ))}
            </div>

            <div className="pb-4">
                {detail.activeTab === 'events' && (
                    <Suspense fallback={<div className="py-8 text-center text-sm text-brand-text-secondary">Memuat pengelolaan acara...</div>}>
                        <ProjectManagement
                            projects={detail.clientProjects}
                            setProjects={setProjects}
                            clients={[client]}
                            packages={packages}
                            paymentInvoiceProjects={detail.clientProjects}
                            transactions={detail.clientTransactions}
                            setTransactions={setTransactions}
                            initialAction={null}
                            setInitialAction={() => undefined}
                            profile={profile}
                            showNotification={showNotification}
                            cards={cards}
                            setCards={setCards}
                            pockets={pockets}
                            setPockets={setPockets}
                            totals={{
                                projects: detail.clientProjects.length,
                                activeProjects: detail.clientProjects.filter(project => !/selesai|dibatalkan/i.test(project.status)).length,
                                clients: 1,
                                activeClients: 1,
                                leads: 0,
                                discussionLeads: 0,
                                followUpLeads: 0,
                                transactions: detail.clientTransactions.length,
                                revenue: 0,
                                expense: 0,
                            }}
                            handleNavigation={handleNavigation}
                            embeddedForClient
                        />
                    </Suspense>
                )}

                {detail.activeTab === 'invoice' && (
                    <ClientDetailInvoiceTab
                        clientProjects={detail.clientProjects}
                        packages={packages}
                        clientPaidByProject={detail.clientPaidByProject}
                        openCostDetails={detail.openCostDetails}
                        setOpenCostDetails={detail.setOpenCostDetails}
                        editingChargeId={detail.editingChargeId}
                        setEditingChargeId={detail.setEditingChargeId}
                        editChargeData={detail.editChargeData}
                        setEditChargeData={detail.setEditChargeData}
                        onStartEditCharge={detail.handleStartEditCharge}
                        onSaveEditCharge={detail.handleSaveEditCharge}
                        onDeleteCharge={detail.handleDeleteCharge}
                        onDeleteAdditionalPackage={detail.handleDeleteAdditionalPackage}
                        onViewInvoice={onViewInvoice}
                        onDeleteProject={onDeleteProject}
                    />
                )}

                {detail.activeTab === 'payments' && (
                    <ClientDetailPaymentsTab
                        clientProjects={detail.clientProjects}
                        clientTransactions={detail.clientTransactions}
                        clientPaidByProject={detail.clientPaidByProject}
                        profile={profile}
                        cards={cards}
                        pockets={pockets}
                        packagesByRegion={detail.packagesByRegion}
                        templates={detail.templates}
                        templateCategories={detail.templateCategories}
                        expenseTemplateCategories={detail.expenseTemplateCategories}
                        transactionFormOpen={detail.transactionFormOpen}
                        setTransactionFormOpen={detail.setTransactionFormOpen}
                        newPayments={detail.newPayments}
                        savingPaymentProjectId={detail.savingPaymentProjectId}
                        onPaymentChange={detail.handleNewPaymentChange}
                        onPaymentProofChange={(projectId, file) => detail.setPaymentProofFiles(prev => ({ ...prev, [projectId]: file }))}
                        onSubmitPayment={detail.handleNewPaymentSubmit}
                        newExpense={detail.newExpense}
                        setNewExpense={detail.setNewExpense}
                        savingExpenseProjectId={detail.savingExpenseProjectId}
                        onExpenseChange={detail.handleNewExpenseChange}
                        onApplyExpenseTemplate={detail.handleApplyExpenseTemplate}
                        onSubmitExpense={detail.handleNewExpenseSubmit}
                        selectedAddPkg={detail.selectedAddPkg}
                        setSelectedAddPkg={detail.setSelectedAddPkg}
                        onAddAdditionalPackage={detail.handleAddAdditionalPackage}
                        newCharge={detail.newCharge}
                        onChargeChange={detail.handleNewChargeChange}
                        onApplyTemplate={detail.handleApplyTemplate}
                        onSetZeroAmount={detail.handleSetZeroAmount}
                        onSubmitCharge={detail.handleNewChargeSubmit}
                        onOpenManageTemplates={() => detail.setShowManageTemplates(true)}
                        onOpenManageExpenseTemplates={() => detail.setShowManageExpenseTemplates(true)}
                        onViewReceipt={onViewReceipt}
                    />
                )}

                {detail.showManageTemplates && (
                    <ManageTemplatesModal onClose={() => detail.setShowManageTemplates(false)} />
                )}
                {detail.showManageExpenseTemplates && (
                    <ManageExpenseTemplatesModal
                        onClose={() => detail.setShowManageExpenseTemplates(false)}
                        categories={profile.expenseCategories}
                    />
                )}
            </div>
        </div>
    );
};

export default ClientDetailModal;
