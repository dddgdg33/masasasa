import React from 'react';
import { Card, Client, FinancialPocket, NavigationAction, Project, ViewType } from '../../../types';
import StatCardModal from '../../../shared/ui/StatCardModal';
import { DollarSignIcon, FolderKanbanIcon, UsersIcon } from '../../../constants';
import { formatCurrency } from '../../../utils/currency';

interface DashboardDetailModalsProps {
    activeModal: 'balance' | 'projects' | 'clients' | null;
    onClose: () => void;
    summary: {
        totalBalance: number;
        activeProjects: number;
        activeClients: number;
    };
    cards: Card[];
    pockets: FinancialPocket[];
    projects: Project[];
    clients: Client[];
    handleNavigation: (view: ViewType, action?: NavigationAction) => void;
}

const DashboardDetailModals: React.FC<DashboardDetailModalsProps> = ({
    activeModal,
    onClose,
    summary,
    cards,
    pockets,
    projects,
    clients,
    handleNavigation,
}) => (
    <>
        <StatCardModal
            isOpen={activeModal === 'balance'}
            onClose={onClose}
            icon={<DollarSignIcon className="w-6 h-6" />}
            title="Total Saldo"
            value={formatCurrency(summary.totalBalance)}
            subtitle="Saldo semua kartu & kas"
            colorVariant="blue"
            description={`Total saldo mencakup semua kartu bank, kartu kredit, dan uang tunai yang Anda miliki.\n\nRincian:\n• Kartu Bank: ${cards.filter(c => c.cardType === 'Debit').length} kartu\n• Kartu Kredit: ${cards.filter(c => c.cardType === 'Kredit').length} kartu\n• Tunai: ${cards.filter(c => c.cardType === 'Tunai').length} akun\n\nSaldo ini diperbarui secara real-time berdasarkan transaksi yang Anda catat.`}
        >
            <div className="space-y-4">
                <h4 className="font-semibold text-brand-text-light border-b border-brand-border pb-2">Kartu & Tunai</h4>
                <div className="space-y-3">
                    {cards.map(card => (
                        <div key={card.id} className="p-3 bg-brand-bg rounded-lg flex justify-between items-center hover:bg-brand-input transition-colors">
                            <p className="font-semibold text-brand-text-light">
                                {card.bankName} {card.id !== 'CARD_CASH' ? `**** ${card.lastFourDigits}` : '(Tunai)'}
                            </p>
                            <p className="font-semibold text-brand-accent">{formatCurrency(card.balance)}</p>
                        </div>
                    ))}
                </div>
                {pockets.length > 0 && (
                    <>
                        <h4 className="font-semibold text-brand-text-light border-b border-brand-border pb-2 mt-6">Kantong</h4>
                        <div className="space-y-3">
                            {pockets.map(pocket => (
                                <div key={pocket.id} className="p-3 bg-brand-bg rounded-lg flex justify-between items-center hover:bg-brand-input transition-colors">
                                    <p className="font-semibold text-brand-text-light">{pocket.name}</p>
                                    <p className="font-semibold text-brand-accent">{formatCurrency(pocket.amount)}</p>
                                </div>
                            ))}
                        </div>
                    </>
                )}
            </div>
        </StatCardModal>

        <StatCardModal
            isOpen={activeModal === 'projects'}
            onClose={onClose}
            icon={<FolderKanbanIcon className="w-6 h-6" />}
            title="Acara Pernikahan Aktif"
            value={summary.activeProjects.toString()}
            subtitle="Acara Pernikahan yang sedang berjalan"
            colorVariant="purple"
            description={`Acara Pernikahan aktif adalah Acara Pernikahan yang statusnya bukan "Selesai" atau "Dibatalkan".\n\nAcara Pernikahan aktif memerlukan perhatian dan tindak lanjut untuk memastikan penyelesaian tepat waktu.`}
        >
            <div className="space-y-3">
                {projects
                    .filter(p => p.status !== 'Selesai' && p.status !== 'Dibatalkan')
                    .map(project => (
                        <div
                            key={project.id}
                            className="p-4 bg-brand-bg rounded-lg hover:bg-brand-input transition-colors cursor-pointer"
                            onClick={() => {
                                onClose();
                                handleNavigation(ViewType.CLIENTS, { type: 'VIEW_CLIENT_DETAILS', id: project.clientId });
                            }}
                        >
                            <div className="flex justify-between items-start mb-2">
                                <p className="font-semibold text-brand-text-light">{project.projectName}</p>
                                <span className="text-xs px-2 py-1 rounded-full bg-brand-accent/20 text-brand-accent">{project.status}</span>
                            </div>
                            <p className="text-sm text-brand-text-secondary">
                                {clients.find(c => c.id === project.clientId)?.name || 'Unknown Client'}
                            </p>
                            <p className="text-sm text-brand-accent font-semibold mt-2">{formatCurrency(project.totalCost)}</p>
                        </div>
                    ))}
            </div>
        </StatCardModal>

        <StatCardModal
            isOpen={activeModal === 'clients'}
            onClose={onClose}
            icon={<UsersIcon className="w-6 h-6" />}
            title="Pengantin Aktif"
            value={summary.activeClients.toString()}
            subtitle="Pengantin dengan Acara Pernikahan berjalan"
            colorVariant="green"
            description={`Pengantin aktif adalah pengantin yang memiliki minimal satu Acara Pernikahan yang sedang berjalan.\n\nMempertahankan hubungan baik dengan pengantin aktif sangat penting untuk bisnis Anda.`}
        >
            <div className="space-y-3">
                {clients
                    .filter(c => projects.some(p => p.clientId === c.id && p.status !== 'Selesai' && p.status !== 'Dibatalkan'))
                    .map(client => {
                        const clientProjects = projects.filter(
                            p => p.clientId === client.id && p.status !== 'Selesai' && p.status !== 'Dibatalkan',
                        );
                        return (
                            <div
                                key={client.id}
                                className="p-4 bg-brand-bg rounded-lg hover:bg-brand-input transition-colors cursor-pointer"
                                onClick={() => {
                                    onClose();
                                    handleNavigation(ViewType.CLIENTS);
                                }}
                            >
                                <p className="font-semibold text-brand-text-light">{client.name}</p>
                                <p className="text-sm text-brand-text-secondary mt-1">{clientProjects.length} Acara Pernikahan aktif</p>
                                <p className="text-xs text-brand-text-secondary mt-1">{client.email}</p>
                            </div>
                        );
                    })}
            </div>
        </StatCardModal>
    </>
);

export default DashboardDetailModals;
