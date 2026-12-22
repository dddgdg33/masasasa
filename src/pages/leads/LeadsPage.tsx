import React from 'react';
import { LightbulbIcon, PlusIcon } from '../../constants';
import Modal from '../../shared/ui/Modal';
import {
    AddOn,
    Card,
    Client,
    FinancialPocket,
    Lead,
    NavigationAction,
    Package,
    Profile,
    Project,
    PromoCode,
    Transaction,
    ViewType,
} from '../../types';
import { ConvertLeadForm } from './components/ConvertLeadForm';
import { LeadForm } from './components/LeadForm';
import { LeadColumnPage } from './components/LeadColumnPage';
import { LeadsFilterBar } from './components/LeadsFilterBar';
import { LeadsKanbanBoard } from './components/LeadsKanbanBoard';
import { LeadsAuxiliaryModals } from './components/LeadsModals';
import { LeadsStatsSection } from './components/LeadsStatsSection';
import { LeadsTableView } from './components/LeadsTableView';
import { ShareMessageModal } from './components/ShareMessageModal';
import { useLeadsManager } from './hooks/useLeadsManager';

interface LeadsProps {
    leads: Lead[];
    setLeads: React.Dispatch<React.SetStateAction<Lead[]>>;
    clients: Client[];
    setClients: React.Dispatch<React.SetStateAction<Client[]>>;
    projects: Project[];
    setProjects: React.Dispatch<React.SetStateAction<Project[]>>;
    packages: Package[];
    addOns: AddOn[];
    transactions: Transaction[];
    setTransactions: React.Dispatch<React.SetStateAction<Transaction[]>>;
    userProfile: Profile;
    setProfile: React.Dispatch<React.SetStateAction<Profile>>;
    showNotification: (message: string) => void;
    handleNavigation: (view: ViewType, action?: NavigationAction) => void;
    cards: Card[];
    setCards: React.Dispatch<React.SetStateAction<Card[]>>;
    pockets: FinancialPocket[];
    setPockets: React.Dispatch<React.SetStateAction<FinancialPocket[]>>;
    promoCodes: PromoCode[];
    setPromoCodes: React.Dispatch<React.SetStateAction<PromoCode[]>>;
    totals: {
        projects: number;
        activeProjects: number;
        clients: number;
        activeClients: number;
        leads: number;
        discussionLeads: number;
        followUpLeads: number;
        transactions: number;
        revenue: number;
        expense: number;
    };
    initialAction?: NavigationAction | null;
    setInitialAction?: (action: NavigationAction | null) => void;
}

export const Leads: React.FC<LeadsProps> = ({
    leads,
    setLeads,
    setClients,
    setProjects,
    packages,
    addOns,
    setTransactions,
    userProfile,
    setProfile,
    showNotification,
    cards,
    setCards,
    promoCodes,
    setPromoCodes,
    initialAction,
    setInitialAction,
}) => {
    const manager = useLeadsManager({
        leads,
        setLeads,
        setClients,
        setProjects,
        packages,
        addOns,
        setTransactions,
        userProfile,
        showNotification,
        cards,
        setCards,
        promoCodes,
        setPromoCodes,
        initialAction,
        setInitialAction,
    });

    const isEmpty = leads.length === 0;

    return (
        <div className="space-y-4 sm:space-y-5">
            {manager.columnViewStatus ? (
                <LeadColumnPage
                    status={manager.columnViewStatus}
                    leadColumns={manager.leadColumns}
                    onBack={() => manager.setColumnViewStatus(null)}
                    onStatusChange={manager.setColumnViewStatus}
                    onViewDetail={manager.setSelectedLeadDetail}
                    onEdit={lead => manager.handleOpenModal('edit', lead)}
                    onDelete={lead => manager.handleDeleteLead(lead.id)}
                    onShare={(type, lead) => manager.setShareModalState({ type, lead })}
                />
            ) : (
            <>
            <LeadsStatsSection
                statCardView={manager.statCardView}
                onChangeStatCardView={manager.setStatCardView}
                activeCardFilter={manager.activeCardFilter}
                totalLeads={manager.totalLeads}
                activeLeads={manager.activeLeads}
                discussionLeads={manager.discussionLeads}
                followUpLeads={manager.followUpLeads}
                convertedLeads={manager.convertedLeads}
                rejectedLeads={manager.rejectedLeads}
                conversionRate={manager.conversionRate}
                newThisMonth={manager.newThisMonth}
                cityStats={manager.cityStats}
                eventMonthStats={manager.eventMonthStats}
                sourceStats={manager.sourceStats}
                onCardClick={manager.handleCardClickAndShowData}
            />

            {isEmpty ? (
                <div className="text-center py-20">
                    <LightbulbIcon className="mx-auto h-16 w-16 text-brand-accent" />
                    <h2 className="mt-4 text-2xl font-bold text-brand-text-light">Selamat Datang di Halaman Calon Pengantin!</h2>
                    <p className="mt-2 text-brand-text-secondary max-w-lg mx-auto">
                        Halaman ini adalah tempat Anda mengelola semua calon pengantin (Calon Pengantin) sebelum mereka resmi menjadi Acara Pernikahan.
                    </p>
                    <button
                        onClick={() => manager.handleOpenModal('add')}
                        className="mt-8 button-primary inline-flex items-center gap-2"
                    >
                        <PlusIcon className="w-5 h-5" />
                        Tambah Calon Pengantin Pertama Anda
                    </button>
                </div>
            ) : (
                <>
                    <LeadsFilterBar
                        activeCardFilter={manager.activeCardFilter}
                        onClearCardFilter={() => manager.setActiveCardFilter(null)}
                        filteredLeadCount={manager.filteredLeads.length}
                        searchTerm={manager.searchTerm}
                        onSearchTermChange={manager.setSearchTerm}
                        cityFilter={manager.cityFilter}
                        onCityFilterChange={manager.setCityFilter}
                        uniqueCities={manager.uniqueCities}
                        sourceFilter={manager.sourceFilter}
                        onSourceFilterChange={manager.setSourceFilter}
                        leadSourceOptions={manager.leadSourceOptions}
                        dateFrom={manager.dateFrom}
                        onDateFromChange={manager.setDateFrom}
                        dateTo={manager.dateTo}
                        onDateToChange={manager.setDateTo}
                        viewMode={manager.viewMode}
                        onViewModeChange={manager.setViewMode}
                        hiddenColumns={manager.hiddenColumns}
                        onToggleHiddenColumns={manager.toggleHiddenColumns}
                        mobileFiltersOpen={manager.mobileFiltersOpen}
                        onToggleMobileFilters={() => manager.setMobileFiltersOpen(prev => !prev)}
                        activeLeadFilterCount={manager.activeLeadFilterCount}
                        onOpenShareModal={() => manager.setIsShareModalOpen(true)}
                        onOpenAddModal={() => manager.handleOpenModal('add')}
                    />

                    {manager.viewMode === 'kanban' && (
                        <LeadsKanbanBoard
                            mobileStatusTab={manager.mobileStatusTab}
                            onMobileStatusTabChange={manager.setMobileStatusTab}
                            filteredLeadCount={manager.filteredLeads.length}
                            leadColumns={manager.leadColumns}
                            paginatedMobileColumns={manager.paginatedMobileColumns}
                            paginatedLeadColumns={manager.paginatedLeadColumns}
                            currentPage={manager.currentPage}
                            leadPageTotal={manager.leadPageTotal}
                            itemsPerPage={manager.itemsPerPage}
                            onPageChange={manager.setCurrentPage}
                            onItemsPerPageChange={manager.setItemsPerPage}
                            onDragStart={manager.handleDragStart}
                            onDragOver={manager.handleDragOver}
                            onDrop={manager.handleDrop}
                            onShareLead={(type, lead) => manager.setShareModalState({ type, lead })}
                            onViewLeadDetail={manager.setSelectedLeadDetail}
                            onOpenColumnView={manager.setColumnViewStatus}
                        />
                    )}

                    {manager.viewMode === 'table' && (
                        <LeadsTableView
                            filteredLeads={manager.filteredLeads}
                            totalLeadsCount={leads.length}
                            paginatedLeads={manager.paginatedLeads}
                            currentPage={manager.currentPage}
                            leadPageTotal={manager.leadPageTotal}
                            itemsPerPage={manager.itemsPerPage}
                            onPageChange={manager.setCurrentPage}
                            onItemsPerPageChange={manager.setItemsPerPage}
                            onEditLead={lead => manager.handleOpenModal('edit', lead)}
                            onConvertLead={lead => manager.handleOpenModal('convert', lead)}
                            onDeleteLead={manager.handleDeleteLead}
                            onNextStatus={manager.handleNextStatus}
                            onShareLead={(type, lead) => manager.setShareModalState({ type, lead })}
                        />
                    )}
                </>
            )}
            </>
            )}

            <Modal
                isOpen={manager.isModalOpen}
                onClose={manager.handleCloseModal}
                title={
                    manager.modalMode === 'add'
                        ? 'Tambah Calon Pengantin Baru'
                        : manager.modalMode === 'edit'
                            ? 'Edit Calon Pengantin'
                            : 'Konversi Calon Pengantin Menjadi Pengantin'
                }
                size={manager.modalMode === 'convert' ? '4xl' : 'lg'}
            >
                {manager.modalMode === 'convert' ? (
                    <ConvertLeadForm
                        formData={manager.convertFormData}
                        setFormData={manager.setConvertFormData}
                        handleFormChange={manager.handleConvertFormChange}
                        handleSubmit={manager.handleSubmit}
                        handleCloseModal={manager.handleCloseModal}
                        packages={packages}
                        addOns={addOns}
                        userProfile={userProfile}
                        cards={cards}
                        promoCodes={promoCodes}
                        isSubmitting={manager.isSubmitting}
                    />
                ) : (
                    <LeadForm
                        formData={manager.leadFormData}
                        handleFormChange={manager.handleLeadFormChange}
                        handleSubmit={manager.handleSubmit}
                        handleCloseModal={manager.handleCloseModal}
                        modalMode={manager.modalMode}
                        leadSources={manager.leadSourceOptions}
                        isSubmitting={manager.isSubmitting}
                    />
                )}
            </Modal>

            {manager.shareModalState && (
                <ShareMessageModal
                    type={manager.shareModalState.type}
                    lead={manager.shareModalState.lead}
                    userProfile={userProfile}
                    publicBookingFormUrl={manager.publicBookingFormUrl}
                    publicPackagesUrl={manager.publicPackagesUrl}
                    regions={manager.regionsWithContent}
                    onClose={() => manager.setShareModalState(null)}
                    showNotification={showNotification}
                    setProfile={setProfile}
                />
            )}

            <LeadsAuxiliaryModals
                isShareModalOpen={manager.isShareModalOpen}
                onCloseShareModal={() => manager.setIsShareModalOpen(false)}
                publicLeadFormUrl={manager.publicLeadFormUrl}
                activeStatModal={manager.activeStatModal}
                onCloseStatModal={() => manager.setActiveStatModal(null)}
                modalTitle={manager.modalData.title}
                modalGroups={manager.modalGroups}
                onApplyStatFilter={manager.setActiveCardFilter}
                onEditLeadFromStat={lead => manager.handleOpenModal('edit', lead)}
                isBookingLinksModalOpen={manager.isBookingLinksModalOpen}
                onCloseBookingLinksModal={() => manager.setIsBookingLinksModalOpen(false)}
                regions={manager.regionsWithContent}
                selectedLeadDetail={manager.selectedLeadDetail}
                onCloseLeadDetail={() => manager.setSelectedLeadDetail(null)}
                onEditFromDetail={lead => {
                    manager.handleOpenModal('edit', lead);
                    manager.setSelectedLeadDetail(null);
                }}
                onConvertFromDetail={lead => {
                    manager.handleOpenModal('convert', lead);
                    manager.setSelectedLeadDetail(null);
                }}
                onShareFromDetail={(type, lead) => manager.setShareModalState({ type, lead })}
                onDeleteFromDetail={lead => {
                    manager.handleDeleteLead(lead.id);
                    manager.setSelectedLeadDetail(null);
                }}
                onMoveStatusFromDetail={manager.handleMoveStatus}
                showNotification={showNotification}
            />
        </div>
    );
};

export default Leads;
