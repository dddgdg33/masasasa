import React, { useEffect, useState } from 'react';
import {
    Card,
    Client,
    FinancialPocket,
    NavigationAction,
    Package,
    PaymentStatus,
    Profile,
    Project,
    Transaction,
    TransactionType,
} from '../../../types';
import { InvoiceDoc, useInvoices } from '../../../features/finance/hooks/useInvoices';
import { DocumentToView, useClientDocumentActions } from '../../../features/clients/hooks/useClientDocumentActions';
import { updateProject as updateProjectInDb } from '../../../services/projects';
import { listTransactionsByProjectIds, updateTransaction as updateTransactionInDb } from '../../../services/transactions';
import { useFinance } from '../../../features/finance/hooks/useFinance';

export interface ReceiptEditFormState {
    date: string;
    description: string;
    amount: string;
    category: string;
    method: string;
}

interface UseInvoicePageManagerArgs {
    clients: Client[];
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
    initialAction?: NavigationAction | null;
    setInitialAction?: (action: NavigationAction | null) => void;
}

export function useInvoicePageManager({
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
}: UseInvoicePageManagerArgs) {
    const [sharePreview, setSharePreview] = useState<{
        title: string;
        message: string;
        phone?: string;
    } | null>(null);
    const [documentToView, setDocumentToView] = useState<DocumentToView | null>(null);
    const [transactionToEdit, setTransactionToEdit] = useState<Transaction | null>(null);
    const [receiptForm, setReceiptForm] = useState<ReceiptEditFormState>({
        date: '',
        description: '',
        amount: '',
        category: '',
        method: '',
    });
    const [clientForDetail, setClientForDetail] = useState<Client | null>(null);
    const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
    const [invoiceToEdit, setInvoiceToEdit] = useState<Project | null>(null);

    const { handleUpdateTransaction: persistTransactionEdit } = useFinance(
        transactions,
        setTransactions,
        pockets,
        setPockets,
        cards,
        setCards,
        showNotification,
    );

    const handleCreateInvoice = () => {
        setInvoiceToEdit(null);
        setIsInvoiceModalOpen(true);
    };

    const handleEditInvoice = (project: Project) => {
        setInvoiceToEdit(project);
        setIsInvoiceModalOpen(true);
    };

    const handleEditReceipt = (transaction: Transaction) => {
        setTransactionToEdit(transaction);
        setReceiptForm({
            date: transaction.date.slice(0, 10),
            description: transaction.description || '',
            amount: String(transaction.amount),
            category: transaction.category || '',
            method: transaction.method || 'Transfer Bank',
        });
    };

    const handleSaveReceipt = async (event: React.FormEvent) => {
        event.preventDefault();
        if (!transactionToEdit) return;

        try {
            const updated = await persistTransactionEdit(
                transactionToEdit.id,
                {
                    date: receiptForm.date,
                    description: receiptForm.description.trim(),
                    amount: Number(receiptForm.amount),
                    category: receiptForm.category.trim(),
                    method: (['Transfer Bank', 'Tunai', 'E-Wallet', 'Sistem', 'Kartu'] as const).includes(
                        receiptForm.method as Transaction['method'],
                    )
                        ? (receiptForm.method as Transaction['method'])
                        : transactionToEdit.method,
                },
                transactionToEdit,
            );

            if (updated.projectId && updated.type === TransactionType.INCOME) {
                const project = projects.find(item => item.id === updated.projectId);
                if (project) {
                    const projectTransactions = await listTransactionsByProjectIds([updated.projectId]);
                    const paidAmount = projectTransactions
                        .filter(item => item.type === TransactionType.INCOME)
                        .reduce((total, item) => total + (Number(item.amount) || 0), 0);
                    const paymentStatus = paidAmount >= project.totalCost
                        ? PaymentStatus.LUNAS
                        : paidAmount > 0
                            ? PaymentStatus.DP_TERBAYAR
                            : PaymentStatus.BELUM_BAYAR;

                    try {
                        const savedProject = await updateProjectInDb(project.id, { amountPaid: paidAmount, paymentStatus });
                        setProjects(prev => prev.map(item => (item.id === savedProject.id ? savedProject : item)));
                    } catch (error) {
                        console.error('[InvoicePage] Failed to sync edited receipt with project:', error);
                        showNotification('Tanda terima tersimpan, tetapi total pembayaran invoice gagal disinkronkan.');
                    }
                }
            }

            setTransactionToEdit(null);
        } catch {
            // The finance hook reports persistence failures.
        }
    };

    useEffect(() => {
        if (initialAction?.type !== 'openInvoice' || !initialAction.id) return;
        const project = projects.find(item => item.id === initialAction.id);
        if (project) handleEditInvoice(project);
        setInitialAction?.(null);
    }, [initialAction, projects, setInitialAction]);

    const handleInvoiceSaved = (savedProject: Project, newTransaction?: Transaction) => {
        setProjects(prev => {
            const exists = prev.some(p => p.id === savedProject.id);
            if (exists) {
                return prev.map(p => (p.id === savedProject.id ? { ...p, ...savedProject } : p));
            }
            return [savedProject, ...prev];
        });

        if (newTransaction) {
            setTransactions(prev => {
                const exists = prev.some(transaction => transaction.id === newTransaction.id);
                return exists
                    ? prev.map(transaction => (transaction.id === newTransaction.id ? newTransaction : transaction))
                    : [newTransaction, ...prev];
            });
        }

        setIsInvoiceModalOpen(false);
        setInvoiceToEdit(null);
    };

    const invoiceState = useInvoices({
        projects,
        transactions,
        clients,
        showNotification,
        onDeleteProject: projectId => setProjects(prev => prev.filter(p => p.id !== projectId)),
        onDeleteTransaction: txId => setTransactions(prev => prev.filter(t => t.id !== txId)),
    });

    const documentActions = useClientDocumentActions({
        documentToView,
        clientForDetail,
        userProfile,
        projects,
        transactions,
        packages,
        showNotification,
        onSignInvoice: async (projectId, signatureDataUrl) => {
            setProjects(prev =>
                prev.map(p => (p.id === projectId ? { ...p, invoiceSignature: signatureDataUrl } : p)),
            );
            try {
                await updateProjectInDb(projectId, { invoiceSignature: signatureDataUrl });
            } catch (error) {
                console.warn('[InvoicePage] Failed to persist invoice signature:', error);
            }
        },
        onSignTransaction: async (txId, signatureDataUrl) => {
            setTransactions(prev =>
                prev.map(t => (t.id === txId ? { ...t, vendorSignature: signatureDataUrl } : t)),
            );
            try {
                await updateTransactionInDb(txId, { vendorSignature: signatureDataUrl });
            } catch (error) {
                console.warn('[InvoicePage] Failed to persist transaction signature:', error);
            }
        },
        onRemoveInvoiceSignature: async projectId => {
            setProjects(prev =>
                prev.map(p => (p.id === projectId ? { ...p, invoiceSignature: undefined } : p)),
            );
            try {
                await updateProjectInDb(projectId, { invoiceSignature: null });
            } catch (error) {
                console.warn('[InvoicePage] Failed to remove invoice signature:', error);
            }
        },
        onRemoveTransactionSignature: async txId => {
            setTransactions(prev =>
                prev.map(t => (t.id === txId ? { ...t, vendorSignature: undefined } : t)),
            );
            try {
                await updateTransactionInDb(txId, { vendorSignature: null });
            } catch (error) {
                console.warn('[InvoicePage] Failed to remove transaction signature:', error);
            }
        },
        setSharePreview,
    });

    const handleViewDoc = (doc: InvoiceDoc) => {
        setClientForDetail(doc.client ?? null);
        if (doc.kind === 'invoice' && doc.project) {
            setDocumentToView({ type: 'invoice', project: doc.project });
        } else if (doc.kind === 'receipt' && doc.transaction) {
            setDocumentToView({ type: 'receipt', transaction: doc.transaction });
        }
    };

    const handleEditDocument = () => {
        if (!documentToView) return;
        const currentDoc = documentToView;
        setDocumentToView(null);
        if (currentDoc.type === 'invoice') {
            handleEditInvoice(currentDoc.project);
        } else if (currentDoc.type === 'receipt') {
            handleEditReceipt(currentDoc.transaction);
        }
    };

    return {
        sharePreview,
        setSharePreview,
        documentToView,
        setDocumentToView,
        transactionToEdit,
        setTransactionToEdit,
        receiptForm,
        setReceiptForm,
        clientForDetail,
        isInvoiceModalOpen,
        setIsInvoiceModalOpen,
        invoiceToEdit,
        setInvoiceToEdit,
        handleCreateInvoice,
        handleEditInvoice,
        handleEditReceipt,
        handleSaveReceipt,
        handleInvoiceSaved,
        handleViewDoc,
        handleEditDocument,
        invoiceState,
        documentActions,
    };
}
