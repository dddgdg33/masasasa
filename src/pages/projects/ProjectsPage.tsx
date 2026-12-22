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
import { PlusIcon } from 'lucide-react';
import Modal from '../../shared/ui/Modal';
import ProjectForm from '../../features/projects/components/ProjectForm';
import ProjectAnalytics from '../../features/projects/components/ProjectAnalytics';
import { ProjectListView, ProjectKanbanView } from '../../features/projects/components/ProjectViews';
import ProjectDetailModal from '../../features/projects/components/ProjectDetailModal';
import QuickStatusModal from '../../features/projects/components/QuickStatusModal';
import ChatModal from '../../features/communication/components/ChatModal';
import ShareMessageModal from '../../features/communication/components/ShareMessageModal';
import ProjectBriefingModal from '../../features/projects/components/ProjectBriefingModal';
import ProjectStatModals from '../../features/projects/components/ProjectStatModals';
import TablePagination from '../../shared/ui/TablePagination';
import { ProjectsFilterBar } from './components/ProjectsFilterBar';
import { useProjectsPageManager } from './hooks/useProjectsPageManager';

export interface ProjectsProps {
    projects: Project[];
    setProjects: React.Dispatch<React.SetStateAction<Project[]>>;
    clients: Client[];
    packages: Package[];
    paymentInvoiceProjects?: Project[];
    transactions: Transaction[];
    setTransactions: React.Dispatch<React.SetStateAction<Transaction[]>>;
    initialAction: NavigationAction | null;
    setInitialAction: (action: NavigationAction | null) => void;
    profile: Profile;
    showNotification: (message: string) => void;
    cards: Card[];
    setCards: React.Dispatch<React.SetStateAction<Card[]>>;
    pockets: FinancialPocket[];
    setPockets: React.Dispatch<React.SetStateAction<FinancialPocket[]>>;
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
    handleNavigation?: (view: ViewType | 'clients', action?: NavigationAction) => void;
    embeddedForClient?: boolean;
}

export const Projects: React.FC<ProjectsProps> = ({
    projects,
    setProjects,
    clients,
    packages,
    paymentInvoiceProjects,
    transactions,
    setTransactions,
    initialAction,
    setInitialAction,
    profile,
    showNotification,
    cards,
    setCards,
    pockets,
    setPockets,
    totals,
    handleNavigation,
    embeddedForClient = false,
}) => {
    const manager = useProjectsPageManager({
        projects,
        setProjects,
        clients,
        packages,
        transactions,
        setTransactions,
        initialAction,
        setInitialAction,
        profile,
        showNotification,
        cards,
        setCards,
        pockets,
        setPockets,
        embeddedForClient,
    });

    const { filters, briefing, projectForm, projectOperations, editMode } = manager;

    const detailModalProps = {
        selectedProject: manager.selectedProject,
        setSelectedProject: manager.setSelectedProject,
        clients,
        profile,
        showNotification,
        setProjects,
        onClose: () => manager.setIsDetailModalOpen(false),
        handleOpenForm: projectForm.handleOpenForm,
        handleProjectDelete: projectOperations.handleProjectDelete,
        handleOpenBriefingModal: () => {
            if (manager.selectedProject) briefing.handleOpenBriefingModal(manager.selectedProject);
        },
        packages,
        transactions,
        paymentInvoiceProjects: paymentInvoiceProjects ?? projects,
        cards,
        pockets,
        setTransactions,
        setCards,
        setPockets,
        onOpenSharePreview: (data: { title: string; message: string; phone?: string }) =>
            manager.setSharePreview({ title: data.title, message: data.message, phone: data.phone }),
        onNavigateToClient: (clientId: string) => {
            manager.setIsDetailModalOpen(false);
            if (handleNavigation) {
                handleNavigation('clients', { type: 'view', id: clientId });
            } else {
                window.location.hash = '#/clients';
            }
        },
        isEditing: editMode.isEditing,
        isSaving: editMode.isSaving,
        editFormData: editMode.editFormData,
        onEnterEditMode: editMode.enterEditMode,
        onCancelEditMode: editMode.cancelEditMode,
        onEditFormChange: editMode.handleEditFormChange,
        onEditSubStatusToggle: editMode.handleEditSubStatusToggle,
        onSaveEdit: editMode.handleSaveEdit,
        sectionEditingEnabled: embeddedForClient,
    };

    return (
        <div className="space-y-3 sm:space-y-4">
            {!manager.isShowingEmbeddedProjectDetail && (
                <div className="flex flex-col sm:flex-row w-full items-stretch sm:items-center justify-between gap-2.5">
                    {!embeddedForClient && (
                        <div>
                            <h2 className="text-xl font-bold text-[#2A3547] tracking-tight">Acara Pernikahan</h2>
                            <p className="text-xs text-[#5A6A85] mt-0.5">Kelola progres dan operasional seluruh acara pernikahan pengantin</p>
                        </div>
                    )}
                    <button
                        onClick={() => projectForm.handleOpenForm('add')}
                        className="min-h-[38px] sm:min-h-[42px] bg-[#5D87FF] hover:bg-[#4871e3] text-white font-bold px-4 py-2 rounded-xl shadow-[0_4px_12px_rgba(93,135,255,0.25)] inline-flex items-center justify-center gap-2 text-xs sm:text-sm transition-all"
                    >
                        <PlusIcon className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />
                        Tambah Acara Pernikahan
                    </button>
                </div>
            )}

            {!manager.isShowingEmbeddedProjectDetail && (
                <div className="space-y-3 sm:space-y-4">
                    {!embeddedForClient && (
                        <ProjectAnalytics
                            projects={projects}
                            projectStatusConfig={profile.projectStatusConfig}
                            totals={totals}
                            onStatCardClick={manager.setActiveStatModal}
                        />
                    )}

                    <ProjectsFilterBar
                        searchTerm={filters.searchTerm}
                        onSearchChange={filters.setSearchTerm}
                        statusFilter={filters.statusFilter}
                        onStatusFilterChange={filters.setStatusFilter}
                        dateFrom={filters.dateFrom}
                        onDateFromChange={filters.setDateFrom}
                        dateTo={filters.dateTo}
                        onDateToChange={filters.setDateTo}
                        viewMode={filters.viewMode}
                        onViewModeChange={filters.setViewMode}
                        mobileFiltersOpen={manager.mobileFiltersOpen}
                        onToggleMobileFilters={() => manager.setMobileFiltersOpen(prev => !prev)}
                        statusConfig={profile.projectStatusConfig}
                    />

                    {filters.viewMode === 'list' ? (
                        <div className="bg-white rounded-2xl shadow-[0_9px_17.5px_rgba(0,0,0,0.05)] border border-[#EAEFF4] overflow-hidden">
                            <div className="px-3 py-2 sm:px-4 sm:py-2.5 border-b border-[#EAEFF4] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 bg-white">
                                <div className="flex items-center gap-1 p-1 bg-[#F4F6F9] rounded-xl border border-[#EAEFF4]">
                                    <button
                                        type="button"
                                        onClick={() => filters.setProjectListTab('active')}
                                        className={`min-h-[32px] sm:min-h-[36px] px-3 py-1 text-xs font-bold rounded-lg transition-all truncate text-center ${
                                            filters.projectListTab === 'active'
                                                ? 'bg-[#5D87FF] text-white shadow-xs'
                                                : 'text-[#5A6A85] hover:text-[#2A3547]'
                                        }`}
                                    >
                                        Aktif ({filters.activeProjects.length})
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => filters.setProjectListTab('completed')}
                                        className={`min-h-[32px] sm:min-h-[36px] px-3 py-1 text-xs font-bold rounded-lg transition-all truncate text-center ${
                                            filters.projectListTab === 'completed'
                                                ? 'bg-[#5D87FF] text-white shadow-xs'
                                                : 'text-[#5A6A85] hover:text-[#2A3547]'
                                        }`}
                                    >
                                        Selesai ({filters.completedAndCancelledProjects.length})
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => filters.setProjectListTab('all')}
                                        className={`min-h-[32px] sm:min-h-[36px] px-3 py-1 text-xs font-bold rounded-lg transition-all truncate text-center ${
                                            filters.projectListTab === 'all'
                                                ? 'bg-[#5D87FF] text-white shadow-xs'
                                                : 'text-[#5A6A85] hover:text-[#2A3547]'
                                        }`}
                                    >
                                        Semua ({filters.filteredProjects.length})
                                    </button>
                                </div>
                                <div className="text-xs text-[#5A6A85] text-right">
                                    Menampilkan <span className="font-bold text-[#2A3547]">{manager.projectPageTotal}</span> Acara
                                </div>
                            </div>
                            <ProjectListView
                                projects={manager.paginatedDisplayProjects}
                                handleOpenDetailModal={manager.handleOpenDetailModal}
                                handleOpenForm={projectForm.handleOpenForm}
                                handleProjectDelete={projectOperations.handleProjectDelete}
                                config={profile.projectStatusConfig}
                                clients={clients}
                                handleQuickStatusChange={projectOperations.handleQuickStatusChange}
                                handleSendMessage={manager.handleSendMessage}
                            />
                            <TablePagination
                                currentPage={manager.currentPage}
                                totalItems={manager.projectPageTotal}
                                itemsPerPage={manager.itemsPerPage}
                                onPageChange={manager.setCurrentPage}
                                onItemsPerPageChange={manager.setItemsPerPage}
                                label="acara"
                                pageSizeOptions={[10, 20, 50]}
                            />
                        </div>
                    ) : (
                        <ProjectKanbanView
                            projects={filters.filteredProjects}
                            clients={clients}
                            handleOpenDetailModal={manager.handleOpenDetailModal}
                            draggedProjectId={projectOperations.draggedProjectId}
                            handleDragStart={projectOperations.handleDragStart}
                            handleDragOver={projectOperations.handleDragOver}
                            handleDrop={projectOperations.handleDrop}
                            config={profile.projectStatusConfig}
                        />
                    )}
                </div>
            )}

            <ProjectForm
                isOpen={projectForm.isFormModalOpen}
                onClose={projectForm.handleCloseForm}
                mode={projectForm.formMode}
                formData={projectForm.formData}
                onFormChange={projectForm.handleFormChange}
                onSubStatusChange={projectForm.handleSubStatusChange}
                onClientChange={projectForm.handleClientChange}
                onCustomSubStatusChange={projectForm.handleCustomSubStatusChange}
                onAddCustomSubStatus={projectForm.addCustomSubStatus}
                onRemoveCustomSubStatus={projectForm.removeCustomSubStatus}
                onSubmit={projectForm.handleFormSubmit}
                clients={clients}
                profile={profile}
                showNotification={showNotification}
                setFormData={projectForm.setFormData}
            />

            {embeddedForClient && manager.isDetailModalOpen && manager.selectedProject ? (
                <div className="space-y-3">
                    {projects.length > 1 && (
                        <button
                            type="button"
                            onClick={() => {
                                manager.setIsDetailModalOpen(false);
                                manager.setSelectedProject(null);
                            }}
                            className="inline-flex min-h-10 items-center rounded-xl border border-[#EAEFF4] bg-white px-3 py-2 text-xs font-bold text-[#5A6A85] hover:text-[#2A3547]"
                        >
                            Kembali ke daftar acara
                        </button>
                    )}
                    <ProjectDetailModal {...detailModalProps} />
                </div>
            ) : (
                <Modal
                    isOpen={manager.isDetailModalOpen}
                    onClose={() => manager.setIsDetailModalOpen(false)}
                    title={`Detail Acara Pernikahan: ${manager.selectedProject?.projectName}`}
                    size="3xl"
                >
                    <ProjectDetailModal {...detailModalProps} />
                </Modal>
            )}

            <ProjectBriefingModal
                isOpen={briefing.isBriefingModalOpen}
                onClose={briefing.handleCloseBriefingModal}
                project={briefing.briefingProject}
                briefingData={briefing.briefingData}
            />

            <ProjectStatModals
                activeStatModal={manager.activeStatModal}
                onClose={() => manager.setActiveStatModal(null)}
                statsForModal={manager.statsForModal}
                allActiveProjectsForStats={manager.allActiveProjectsForStats}
                projects={projects}
                clients={clients}
            />

            <QuickStatusModal
                isOpen={manager.quickStatusModalOpen}
                onClose={() => {
                    manager.setQuickStatusModalOpen(false);
                    manager.setSelectedProjectForStatus(null);
                }}
                project={manager.selectedProjectForStatus}
                statusConfig={profile.projectStatusConfig}
                onStatusChange={projectOperations.handleQuickStatusChange}
                showNotification={showNotification}
            />

            {manager.chatModalData && (
                <ChatModal
                    isOpen={!!manager.chatModalData}
                    onClose={() => manager.setChatModalData(null)}
                    project={manager.chatModalData.project}
                    client={manager.chatModalData.client}
                    userProfile={profile}
                    onSendMessage={(_projectId, messageText) => {
                        manager.setSharePreview({
                            title: `Bagikan Pesan - ${manager.chatModalData!.client.name}`,
                            message: messageText,
                            phone: manager.chatModalData!.client.whatsapp || manager.chatModalData!.client.phone,
                        });
                    }}
                />
            )}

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
        </div>
    );
};

export default Projects;
