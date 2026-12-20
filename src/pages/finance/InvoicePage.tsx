import React from 'react';
import {
    Card,
    Client,
    FinancialPocket,
    NavigationAction,
    Package,
    Profile,
    Project,
    Transaction,
    ViewType,
} from '../../types';
import InvoiceStatsBar from '../../features/finance/components/InvoiceStatsBar';
import InvoiceFilterBar from '../../features/finance/components/InvoiceFilterBar';
import InvoiceListTable from '../../features/finance/components/InvoiceListTable';
import ClientDocumentModal from '../../features/clients/components/ClientDocumentModal';
import ShareMessageModal from '../../features/communication/components/ShareMessageModal';
import InvoiceFormModal from '../../features/finance/components/InvoiceFormModal';
import { useInvoicePageManager } from './hooks/useInvoicePageManager';
import { InvoiceDeleteConfirmModal, ReceiptEditModal } from './components/InvoiceModals';

interface InvoicePageProps {
    clients: Client[];
    setClients?: React.Dispatch<React.SetStateAction<Client[]>>;
    projects: Project[];
    setProjects: React.Dispatch<React.SetStateAction<Project[]>>;
    transactions: Transaction[];
    setTransactions: React.Dispatch<React.SetStateAction<Transaction[]>>;
    cards: Card[];
    setCards: React.Dispatch<React.SetStateAction<Card[]>>;
    pockets: FinancialPocket[];
    setPockets: React.Dispatch<React.SetStateAction<FinancialPocket[]>>;
    packages: Package[];
    userProfile: Profile;
    showNotification: (msg: string) => void;
    handleNavigation: (view: ViewType, action?: NavigationAction) => void;
    initialAction?: NavigationAction | null;
    setInitialAction?: (action: NavigationAction | null) => void;
}

const InvoicePage: React.FC<InvoicePageProps> = ({
    clients,
    projects,
    setProjects,
    transactions,
    setTransactions,
    cards,
    setCards,
    pockets,
    setPockets,
    packages,
    userProfile,
    showNotification,
    initialAction,
    setInitialAction,
}) => {
    const manager = useInvoicePageManager({
        clients,
        projects,
        setProjects,
        transactions,
        setTransactions,
        cards,
        setCards,
        pockets,
        setPockets,
        packages,
        userProfile,
        showNotification,
        initialAction,
        setInitialAction,
    });

    const { invoiceState, documentActions } = manager;

    return (
        <div className="min-h-screen bg-brand-bg">
            <div className="sticky top-0 z-10 bg-brand-bg/80 backdrop-blur-md border-b border-brand-border px-4 sm:px-6 py-4">
                <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
                    <div>
                        <h1 className="text-xl font-black text-brand-text-primary tracking-tight">Daftar Invoice</h1>
                        <p className="text-xs text-brand-text-secondary mt-0.5">
                            {invoiceState.filteredDocs.length} dokumen ditemukan
                        </p>
                    </div>
                    <button
                        onClick={manager.handleCreateInvoice}
                        className="btn-box-add flex items-center gap-2 px-4 py-2 text-sm"
                    >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                        </svg>
                        <span className="hidden sm:inline">Invoice Baru</span>
                    </button>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-6 space-y-4 sm:space-y-6">
                <InvoiceStatsBar stats={invoiceState.stats} />

                <div className="bg-brand-surface border border-brand-border rounded-2xl p-4">
                    <InvoiceFilterBar
                        searchTerm={invoiceState.searchTerm}
                        onSearchChange={invoiceState.setSearchTerm}
                        filterKind={invoiceState.filterKind}
                        onFilterKindChange={invoiceState.setFilterKind}
                        filterStatus={invoiceState.filterStatus}
                        onFilterStatusChange={invoiceState.setFilterStatus}
                        filterClientId={invoiceState.filterClientId}
                        onFilterClientChange={invoiceState.setFilterClientId}
                        filterMonth={invoiceState.filterMonth}
                        onFilterMonthChange={invoiceState.setFilterMonth}
                        clientOptions={invoiceState.clientOptions}
                    />
                </div>

                <div className="bg-brand-surface border border-brand-border rounded-2xl overflow-hidden">
                    <InvoiceListTable
                        docs={invoiceState.filteredDocs}
                        sortField={invoiceState.sortField}
                        sortDir={invoiceState.sortDir}
                        onSort={invoiceState.handleSort}
                        onView={manager.handleViewDoc}
                        onEdit={doc => {
                            if (doc.kind === 'invoice' && doc.project) {
                                manager.handleEditInvoice(doc.project);
                            } else if (doc.kind === 'receipt' && doc.transaction) {
                                manager.handleEditReceipt(doc.transaction);
                            }
                        }}
                        onDelete={invoiceState.setDeleteConfirm}
                        onAdd={manager.handleCreateInvoice}
                    />
                </div>
            </div>

            <ClientDocumentModal
                documentToView={manager.documentToView}
                onClose={() => manager.setDocumentToView(null)}
                clientForDetail={manager.clientForDetail}
                userProfile={userProfile}
                packages={packages}
                projects={projects}
                transactions={transactions}
                isSignatureModalOpen={documentActions.isSignatureModalOpen}
                setIsSignatureModalOpen={documentActions.setIsSignatureModalOpen}
                onSaveSignature={documentActions.handleSaveSignature}
                onRemoveSignature={documentActions.handleRemoveSignature}
                onEditDocument={manager.handleEditDocument}
                onDownloadPDF={documentActions.handleDownloadPDF}
                onShareDocumentWA={documentActions.handleShareDocumentWA}
            />

            <InvoiceFormModal
                isOpen={manager.isInvoiceModalOpen}
                onClose={() => {
                    manager.setIsInvoiceModalOpen(false);
                    manager.setInvoiceToEdit(null);
                }}
                projectToEdit={manager.invoiceToEdit}
                clients={clients}
                packages={packages}
                transactions={transactions}
                userProfile={userProfile}
                showNotification={showNotification}
                onSuccess={manager.handleInvoiceSaved}
            />

            <ReceiptEditModal
                isOpen={!!manager.transactionToEdit}
                receiptForm={manager.receiptForm}
                setReceiptForm={manager.setReceiptForm}
                onClose={() => manager.setTransactionToEdit(null)}
                onSubmit={manager.handleSaveReceipt}
            />

            {manager.sharePreview && (
                <ShareMessageModal
                    isOpen={!!manager.sharePreview}
                    onClose={() => manager.setSharePreview(null)}
                    title={manager.sharePreview.title}
                    initialMessage={manager.sharePreview.message}
                    phone={manager.sharePreview.phone}
                    showNotification={showNotification}
                />
            )}

            <InvoiceDeleteConfirmModal
                doc={invoiceState.deleteConfirm}
                isDeleting={invoiceState.isDeleting}
                onConfirm={invoiceState.handleDeleteConfirm}
                onCancel={() => invoiceState.setDeleteConfirm(null)}
            />
        </div>
    );
};

export default InvoicePage;
