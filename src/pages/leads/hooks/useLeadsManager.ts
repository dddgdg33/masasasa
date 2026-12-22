import React, { useEffect, useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { ClientType, ContactChannel, Lead, LeadStatus } from '../../../types';
import { buildPublicShareUrl } from '../../../utils/publicRouting';
import {
    ActiveLeadCardFilter,
    ConvertLeadExtendedValues,
    LeadEditorFormState,
    QrCodeConstructor,
    UseLeadsManagerParams,
    createEmptyConvertForm,
    createEmptyLeadForm,
} from './leadsTypes';
import { useLeadsAnalytics } from './useLeadsAnalytics';
import { useLeadMutations } from './useLeadMutations';

export type {
    ActiveLeadCardFilter,
    ConvertLeadExtendedValues,
    LeadEditorFormState,
    LeadStatCardTriggerType,
} from './leadsTypes';

export function useLeadsManager({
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
}: UseLeadsManagerParams) {
    const queryClient = useQueryClient();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState<'add' | 'edit' | 'convert'>('add');
    const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
    const [selectedLeadDetail, setSelectedLeadDetail] = useState<Lead | null>(null);
    const [leadFormData, setLeadFormData] = useState<LeadEditorFormState>(createEmptyLeadForm);
    const [convertFormData, setConvertFormData] = useState<ConvertLeadExtendedValues>(createEmptyConvertForm);

    const [isShareModalOpen, setIsShareModalOpen] = useState(false);
    const [isBookingLinksModalOpen, setIsBookingLinksModalOpen] = useState(false);
    const [activeStatModal, setActiveStatModal] = useState<string | null>(null);
    const [hiddenColumns, setHiddenColumns] = useState<Set<LeadStatus>>(new Set());
    const [searchTerm, setSearchTerm] = useState('');
    const [sourceFilter, setSourceFilter] = useState<ContactChannel | 'all'>('all');
    const [cityFilter, setCityFilter] = useState<string>('all');
    const [dateFrom, setDateFrom] = useState('');
    const [dateTo, setDateTo] = useState('');
    const [statCardView, setStatCardView] = useState<'insights' | 'pipeline'>('insights');
    const [activeCardFilter, setActiveCardFilter] = useState<ActiveLeadCardFilter | null>(null);
    const [shareModalState, setShareModalState] = useState<{ type: 'package' | 'booking'; lead: Lead } | null>(null);
    const [viewMode, setViewMode] = useState<'kanban' | 'table'>('kanban');
    const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
    const [mobileStatusTab, setMobileStatusTab] = useState<'all' | LeadStatus>('all');
    const [columnViewStatus, setColumnViewStatus] = useState<LeadStatus | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (initialAction?.id && leads.length > 0) {
            const found = leads.find(l => l.id === initialAction.id);
            if (found) {
                setSelectedLeadDetail(found);
                if (setInitialAction) setInitialAction(null);
            }
        }
    }, [initialAction, leads, setInitialAction]);

    const publicLeadFormUrl = useMemo(() => buildPublicShareUrl('lead'), []);
    const publicBookingFormUrl = useMemo(() => buildPublicShareUrl('booking'), []);
    const publicPackagesUrl = useMemo(() => buildPublicShareUrl('packages'), []);

    useEffect(() => {
        const qrConstructor = (window as Window & { QRCode?: QrCodeConstructor }).QRCode;
        if (isShareModalOpen && typeof qrConstructor !== 'undefined') {
            const qrCodeContainer = document.getElementById('lead-form-qrcode');
            if (qrCodeContainer) {
                qrCodeContainer.innerHTML = '';
                new qrConstructor(qrCodeContainer, {
                    text: publicLeadFormUrl,
                    width: 200,
                    height: 200,
                    colorDark: '#020617',
                    colorLight: '#ffffff',
                    correctLevel: 2,
                });
            }
        }
    }, [isShareModalOpen, publicLeadFormUrl]);

    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, sourceFilter, cityFilter, dateFrom, dateTo, activeCardFilter, mobileStatusTab]);

    useEffect(() => {
        void queryClient.invalidateQueries({ queryKey: ['leads', 'page'] });
    }, [leads, queryClient]);

    const toggleHiddenColumns = () => {
        setHiddenColumns(prev => {
            const newHidden = new Set(prev);
            const completedStatuses: LeadStatus[] = [LeadStatus.CONVERTED, LeadStatus.REJECTED];
            if (newHidden.has(LeadStatus.CONVERTED)) {
                completedStatuses.forEach(s => newHidden.delete(s));
            } else {
                completedStatuses.forEach(s => newHidden.add(s));
            }
            return newHidden;
        });
    };

    const handleDragStart = (e: React.DragEvent<HTMLDivElement>, leadId: string) => {
        e.dataTransfer.setData('leadId', leadId);
    };

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => e.preventDefault();

    const handleOpenModal = (mode: 'add' | 'edit' | 'convert', lead?: Lead) => {
        setModalMode(mode);
        setSelectedLead(lead || null);
        if (mode === 'edit' && lead) {
            setLeadFormData({
                name: lead.name,
                contactChannel: lead.contactChannel,
                location: lead.location || '',
                address: lead.address || '',
                whatsapp: lead.whatsapp || '',
                eventDate: lead.eventDate || '',
                notes: lead.notes || '',
                status: lead.status,
                date: lead.date,
            });
        } else if (mode === 'convert' && lead) {
            setConvertFormData({
                clientName: lead.name,
                email: '',
                phone: '',
                whatsapp: lead.whatsapp || '',
                instagram: '',
                clientType: ClientType.DIRECT,
                projectName: `${lead.name}`,
                projectType: userProfile.projectTypes[0] || '',
                location: lead.location,
                address: lead.address || '',
                date: lead.eventDate || new Date().toISOString().split('T')[0],
                packageId: '',
                selectedAddOnIds: [],
                dp: '',
                dpDestinationCardId: '',
                notes: lead.notes || '',
                promoCodeId: '',
            });
        } else {
            setLeadFormData(createEmptyLeadForm());
        }
        setIsModalOpen(true);
    };

    const handleCloseModal = () => setIsModalOpen(false);

    const handleLeadFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setLeadFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleConvertFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target;
        if (type === 'checkbox') {
            const { id, checked } = e.target as HTMLInputElement;
            setConvertFormData(prev => ({
                ...prev,
                selectedAddOnIds: checked ? [...prev.selectedAddOnIds, id] : prev.selectedAddOnIds.filter(addOnId => addOnId !== id),
            }));
        } else {
            setConvertFormData(prev => ({ ...prev, [name]: value }));
        }
    };

    const analytics = useLeadsAnalytics({
        leads,
        packages,
        addOns,
        userProfile,
        searchTerm,
        sourceFilter,
        cityFilter,
        dateFrom,
        dateTo,
        activeCardFilter,
        setActiveCardFilter,
        mobileStatusTab,
        hiddenColumns,
        currentPage,
        itemsPerPage,
        activeStatModal,
        setActiveStatModal,
    });

    const mutations = useLeadMutations({
        leads,
        setLeads,
        setClients,
        setProjects,
        packages,
        addOns,
        setTransactions,
        cards,
        setCards,
        promoCodes,
        setPromoCodes,
        showNotification,
        modalMode,
        selectedLead,
        leadFormData,
        convertFormData,
        isSubmitting,
        setIsSubmitting,
        handleOpenModal,
        handleCloseModal,
    });

    return {
        isModalOpen,
        modalMode,
        selectedLeadDetail,
        setSelectedLeadDetail,
        leadFormData,
        convertFormData,
        setConvertFormData,
        isShareModalOpen,
        setIsShareModalOpen,
        isBookingLinksModalOpen,
        setIsBookingLinksModalOpen,
        activeStatModal,
        setActiveStatModal,
        hiddenColumns,
        toggleHiddenColumns,
        searchTerm,
        setSearchTerm,
        sourceFilter,
        setSourceFilter,
        cityFilter,
        setCityFilter,
        dateFrom,
        setDateFrom,
        dateTo,
        setDateTo,
        statCardView,
        setStatCardView,
        activeCardFilter,
        setActiveCardFilter,
        shareModalState,
        setShareModalState,
        viewMode,
        setViewMode,
        mobileFiltersOpen,
        setMobileFiltersOpen,
        mobileStatusTab,
        setMobileStatusTab,
        columnViewStatus,
        setColumnViewStatus,
        publicLeadFormUrl,
        publicBookingFormUrl,
        publicPackagesUrl,
        currentPage,
        setCurrentPage,
        itemsPerPage,
        setItemsPerPage,
        isSubmitting,
        handleDragStart,
        handleDragOver,
        handleOpenModal,
        handleCloseModal,
        handleLeadFormChange,
        handleConvertFormChange,
        ...analytics,
        ...mutations,
    };
}
