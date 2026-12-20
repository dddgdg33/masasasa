import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
    Card,
    Client,
    FinancialPocket,
    NavigationAction,
    Package,
    Profile,
    Project,
    Transaction,
} from '../../../types';
import { useProjectFilters } from '../../../features/projects/hooks/useProjectFilters';
import { useProjectBriefing } from '../../../features/projects/hooks/useProjectBriefing';
import { useProjectForm } from '../../../features/projects/hooks/useProjectForm';
import { useProjectEditMode } from '../../../features/projects/hooks/useProjectEditMode';
import { useProjectOperations } from '../../../features/projects/hooks/useProjectOperations';
import { calculateProjectsModalStats } from '../../../features/projects/utils/projectCalculations';
import { getProjectWithRelations, listProjectsPaginated } from '../../../services/projects';

export type SharePreviewData = {
    title: string;
    message: string;
    phone?: string | null;
} | null;

interface UseProjectsPageManagerArgs {
    projects: Project[];
    setProjects: React.Dispatch<React.SetStateAction<Project[]>>;
    clients: Client[];
    packages: Package[];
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
    embeddedForClient: boolean;
}

export function useProjectsPageManager({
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
}: UseProjectsPageManagerArgs) {
    const queryClient = useQueryClient();

    const [chatModalData, setChatModalData] = useState<{ project: Project; client: Client } | null>(null);
    const [sharePreview, setSharePreview] = useState<SharePreviewData>(null);
    const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
    const [selectedProject, setSelectedProject] = useState<Project | null>(null);
    const [quickStatusModalOpen, setQuickStatusModalOpen] = useState(false);
    const [selectedProjectForStatus, setSelectedProjectForStatus] = useState<Project | null>(null);
    const [activeStatModal, setActiveStatModal] = useState<string | null>(null);
    const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
    const hasAutoOpenedEmbeddedProject = useRef(false);

    const scopedProjects = useMemo(() => {
        if (!embeddedForClient) return projects;
        const allowedClientIds = new Set(clients.map(c => c.id).filter(Boolean));
        const byId = new Map<string, Project>();
        projects.forEach(p => {
            if (!p?.id) return;
            if (allowedClientIds.size > 0 && !allowedClientIds.has(p.clientId)) return;
            byId.set(p.id, p);
        });
        return Array.from(byId.values());
    }, [embeddedForClient, projects, clients]);

    const filters = useProjectFilters(scopedProjects);
    const {
        searchTerm,
        statusFilter,
        dateFrom,
        dateTo,
        viewMode,
        projectListTab,
    } = filters;

    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);

    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, dateFrom, dateTo, statusFilter, projectListTab]);

    const projectPageQuery = useQuery({
        queryKey: ['projects', 'page', currentPage, itemsPerPage, searchTerm, statusFilter, dateFrom, dateTo, projectListTab],
        queryFn: () => listProjectsPaginated(currentPage, itemsPerPage, searchTerm, {
            status: statusFilter === 'all' ? undefined : statusFilter,
            statusGroup: projectListTab === 'all' ? undefined : projectListTab,
            dateFrom: dateFrom || undefined,
            dateTo: dateTo || undefined,
        }),
        enabled: viewMode === 'list' && !embeddedForClient,
        placeholderData: previous => previous,
    });

    useEffect(() => {
        if (!embeddedForClient) {
            void queryClient.invalidateQueries({ queryKey: ['projects', 'page'] });
        }
    }, [projects, queryClient, embeddedForClient]);

    const paginatedDisplayProjects = useMemo(() => {
        if (embeddedForClient) {
            const start = (currentPage - 1) * itemsPerPage;
            return filters.displayProjects.slice(start, start + itemsPerPage);
        }
        return projectPageQuery.data?.projects || [];
    }, [embeddedForClient, filters.displayProjects, currentPage, itemsPerPage, projectPageQuery.data?.projects]);

    const projectPageTotal = embeddedForClient
        ? filters.displayProjects.length
        : (projectPageQuery.data?.total || 0);

    const briefing = useProjectBriefing(profile);

    const projectForm = useProjectForm({
        projects,
        setProjects,
        clients,
        packages,
        transactions,
        setTransactions,
        cards,
        setCards,
        profile,
        showNotification,
        setSelectedProject,
    });

    const projectOperations = useProjectOperations({
        projects,
        setProjects,
        selectedProject,
        formData: projectForm.formData,
        setFormData: projectForm.setFormData,
        setTransactions,
        cards,
        setCards,
        pockets,
        setPockets,
        profile,
        showNotification,
    });

    const editMode = useProjectEditMode({
        projects,
        setProjects,
        transactions,
        setTransactions,
        cards,
        setCards,
        profile,
        showNotification,
        setSelectedProject,
    });

    const { activeCount, allActiveProjectsForStats, deadlineSoonProjects, topProjectType, topStatus } =
        useMemo(() => calculateProjectsModalStats(projects), [projects]);

    const statsForModal = useMemo(
        () => ({
            activeCount,
            allActiveProjectsForStats,
            deadlineSoonProjects,
            topProjectType,
            topStatus,
        }),
        [activeCount, allActiveProjectsForStats, deadlineSoonProjects, topProjectType, topStatus],
    );

    useEffect(() => {
        if (!selectedProject) return;
        const updated = projects.find(p => p.id === selectedProject.id);
        if (!updated) return;

        const hasChanged =
            updated.status !== selectedProject.status ||
            updated.progress !== selectedProject.progress ||
            updated.date !== selectedProject.date ||
            updated.deadlineDate !== selectedProject.deadlineDate ||
            updated.totalCost !== selectedProject.totalCost ||
            updated.amountPaid !== selectedProject.amountPaid ||
            updated.paymentStatus !== selectedProject.paymentStatus ||
            updated.finalDriveLink !== selectedProject.finalDriveLink ||
            updated.clientDriveLink !== selectedProject.clientDriveLink ||
            updated.updatedAt !== selectedProject.updatedAt;

        if (hasChanged) {
            setSelectedProject(prev => {
                if (!prev || prev.id !== updated.id) return prev;
                return { ...prev, ...updated };
            });
        }
    }, [
        projects,
        selectedProject,
    ]);

    const handleOpenDetailModal = useCallback((project: Project) => {
        setSelectedProject(project);
        setIsDetailModalOpen(true);

        (async () => {
            try {
                const fresh = await getProjectWithRelations(project.id);
                if (fresh) {
                    setSelectedProject(fresh);
                    setProjects(prev => prev.map(p => p.id === project.id ? fresh : p));
                }
            } catch (err) {
                console.warn('[Projects] Background fetch failed for detail:', err);
            }
        })();
    }, [setProjects]);

    useEffect(() => {
        if (
            embeddedForClient &&
            projects.length === 1 &&
            !hasAutoOpenedEmbeddedProject.current
        ) {
            hasAutoOpenedEmbeddedProject.current = true;
            handleOpenDetailModal(projects[0]);
        }
    }, [embeddedForClient, projects, handleOpenDetailModal]);

    useEffect(() => {
        if (initialAction && initialAction.type === 'VIEW_PROJECT_DETAILS' && initialAction.id) {
            const projectToView = projects.find(p => p.id === initialAction.id);
            if (projectToView) {
                handleOpenDetailModal(projectToView);
            }
            setInitialAction(null);
        }
    }, [initialAction, projects, setInitialAction, handleOpenDetailModal]);

    const handleSendMessage = (project: Project) => {
        const client = clients.find(c => c.id === project.clientId);
        if (!client) return;
        setChatModalData({ project, client });
    };

    const isShowingEmbeddedProjectDetail =
        embeddedForClient && isDetailModalOpen && selectedProject !== null;

    return {
        chatModalData,
        setChatModalData,
        sharePreview,
        setSharePreview,
        isDetailModalOpen,
        setIsDetailModalOpen,
        selectedProject,
        setSelectedProject,
        quickStatusModalOpen,
        setQuickStatusModalOpen,
        selectedProjectForStatus,
        setSelectedProjectForStatus,
        activeStatModal,
        setActiveStatModal,
        mobileFiltersOpen,
        setMobileFiltersOpen,
        currentPage,
        setCurrentPage,
        itemsPerPage,
        setItemsPerPage,
        paginatedDisplayProjects,
        projectPageTotal,
        allActiveProjectsForStats,
        statsForModal,
        isShowingEmbeddedProjectDetail,
        handleOpenDetailModal,
        handleSendMessage,
        filters,
        briefing,
        projectForm,
        projectOperations,
        editMode,
    };
}
