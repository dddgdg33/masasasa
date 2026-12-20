import React from 'react';
import { Client, NavigationAction, Profile, Project, User, ViewType } from '../../../types';
import { ClockIcon, FolderKanbanIcon, UsersIcon } from '../../../constants';
import StatCard from '../../../shared/ui/StatCard';
import { useCalendarManager } from '../hooks/useCalendarManager';
import GoogleCalendarFeedModal from './GoogleCalendarFeedModal';
import { AgendaView } from './calendar/AgendaView';
import { CalendarHeader } from './calendar/CalendarHeader';
import { CalendarMobileFilterSheet, CalendarStatAndInfoModals } from './calendar/CalendarModals';
import { CalendarSidebar } from './calendar/CalendarSidebar';
import { CalendarSkeleton } from './calendar/CalendarTooltipAndSkeleton';
import { ClientView } from './calendar/ClientView';
import { DayView } from './calendar/DayView';
import { EventPanel } from './calendar/EventPanel';
import { MonthView } from './calendar/MonthView';
import { WeekView } from './calendar/WeekView';
import { YearView } from './calendar/YearView';

interface CalendarViewProps {
    projects: Project[];
    setProjects: React.Dispatch<React.SetStateAction<Project[]>>;
    profile: Profile;
    clients: Client[];
    handleNavigation: (view: ViewType, action?: NavigationAction) => void;
    currentUser: User | null;
}

export const CalendarView: React.FC<CalendarViewProps> = ({
    projects,
    setProjects,
    profile,
    clients,
    handleNavigation,
    currentUser,
}) => {
    const calendar = useCalendarManager({
        projects,
        setProjects,
        profile,
        clients,
        handleNavigation,
    });

    return (
        <div className="flex min-h-[calc(100vh-8rem)] lg:h-[calc(100vh-8rem)] bg-brand-surface rounded-2xl overflow-visible lg:overflow-hidden relative">
            <CalendarSidebar
                profile={profile}
                isClientProjectVisible={calendar.filters.isClientProjectVisible}
                visibleEventTypes={calendar.filters.visibleEventTypes}
                selectedClientId={calendar.filters.selectedClientId}
                clientsThisMonth={calendar.clientsThisMonth}
                stats={calendar.stats}
                searchTerm={calendar.searchTerm}
                onSearchChange={calendar.setSearchTerm}
                onAddEvent={() => calendar.handleOpenPanelForAdd(new Date(calendar.currentDate))}
                onClientFilterChange={v => calendar.handleFilterChange('client', v)}
                onEventTypeFilterChange={v => calendar.handleFilterChange('event', v)}
                onClientSelect={calendar.handleClientSelect}
                currentDate={calendar.currentDate}
                onDateSelect={calendar.setCurrentDate}
            />

            <CalendarMobileFilterSheet
                isOpen={calendar.isMobileFilterOpen}
                onClose={() => calendar.setIsMobileFilterOpen(false)}
                searchTerm={calendar.searchTerm}
                onSearchChange={calendar.setSearchTerm}
                isClientProjectVisible={calendar.filters.isClientProjectVisible}
                visibleEventTypes={calendar.filters.visibleEventTypes}
                selectedClientId={calendar.filters.selectedClientId}
                clientsThisMonth={calendar.clientsThisMonth}
                profile={profile}
                onFilterChange={calendar.handleFilterChange}
                onClientSelect={calendar.handleClientSelect}
                onReset={calendar.resetCalendarFilters}
            />

            <div className="flex min-w-0 max-w-full flex-1 flex-row min-h-0 overflow-visible lg:overflow-hidden">
                <div className="flex-1 min-w-0 flex flex-col overflow-visible lg:overflow-y-auto">
                    <div className="hidden sm:block p-2.5 sm:p-4 border-b border-brand-border/40 bg-brand-bg/30">
                        <div className="grid grid-cols-2 sm:grid-cols-3 auto-rows-fr gap-3 sm:gap-4 [&>div]:min-h-[120px]">
                            <StatCard
                                icon={<FolderKanbanIcon />}
                                title="Acara Agenda"
                                value={calendar.stats.totalProjects.toString()}
                                colorVariant="blue"
                                compactOnMobile
                                iconBesideContentOnMobile
                                onClick={() => calendar.setSelectedStatModal('events')}
                            />
                            <StatCard
                                icon={<ClockIcon />}
                                title="Internal"
                                value={calendar.stats.totalInternal.toString()}
                                colorVariant="orange"
                                compactOnMobile
                                iconBesideContentOnMobile
                                onClick={() => calendar.setSelectedStatModal('internal')}
                            />
                            <StatCard
                                icon={<UsersIcon />}
                                title="Pengantin"
                                value={calendar.stats.totalClients.toString()}
                                colorVariant="purple"
                                compactOnMobile
                                iconBesideContentOnMobile
                                onClick={() => calendar.setSelectedStatModal('clients')}
                            />
                        </div>
                    </div>

                    <CalendarHeader
                        currentDate={calendar.currentDate}
                        selectedYear={calendar.selectedYear}
                        viewMode={calendar.viewMode}
                        stats={calendar.stats}
                        onFilterClick={() => calendar.setIsMobileFilterOpen(true)}
                        activeFilterCount={calendar.activeFilterCount}
                        onStatClick={calendar.setSelectedStatModal}
                        onAddEvent={() => calendar.handleOpenPanelForAdd(new Date(calendar.currentDate))}
                        onPrev={calendar.handlePrevPeriod}
                        onNext={calendar.handleNextPeriod}
                        onToday={calendar.handleToday}
                        onViewModeChange={calendar.setViewMode}
                        onYearChange={calendar.setSelectedYear}
                        onInfoClick={() => calendar.setIsInfoModalOpen(true)}
                        onPrint={calendar.handlePrint}
                        onExport={calendar.handleExportICS}
                        onGoogleSync={currentUser?.role === 'Admin' ? () => calendar.setIsGoogleCalendarFeedOpen(true) : undefined}
                    />

                    {currentUser?.role === 'Admin' && (
                        <GoogleCalendarFeedModal
                            isOpen={calendar.isGoogleCalendarFeedOpen}
                            onClose={() => calendar.setIsGoogleCalendarFeedOpen(false)}
                        />
                    )}

                    {calendar.isLoadingEvents && calendar.viewMode === 'Agenda' && (
                        <p role="status" className="mx-3 mt-3 rounded-xl bg-brand-bg px-3 py-2 text-xs text-brand-text-secondary">
                            Memuat agenda bulan ini...
                        </p>
                    )}

                    {calendar.calendarLoadError && (
                        <div role="alert" className="mx-3 mt-3 flex items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
                            <p>Acara internal gagal dimuat. Data acara tetap tersedia.</p>
                            <button
                                type="button"
                                onClick={calendar.retryCalendarLoad}
                                className="shrink-0 rounded-lg border border-amber-300 px-3 py-2 font-semibold hover:bg-amber-100"
                            >
                                Coba lagi
                            </button>
                        </div>
                    )}

                    <div
                        className="flex-none lg:flex-1 calendar-grid-container"
                        onTouchStart={calendar.handleTouchStart}
                        onTouchEnd={calendar.handleTouchEnd}
                    >
                        {calendar.isLoadingEvents && calendar.viewMode !== 'Agenda' && <CalendarSkeleton />}
                        {calendar.viewMode === 'Day' ? (
                            <DayView
                                currentDate={calendar.currentDate}
                                eventsByDate={calendar.eventsByDate}
                                profile={profile}
                                clients={clients}
                                onEventClick={calendar.handleOpenPanelForEdit}
                            />
                        ) : calendar.viewMode === 'Week' ? (
                            <WeekView
                                currentDate={calendar.currentDate}
                                eventsByDate={calendar.eventsByDate}
                                profile={profile}
                                clients={clients}
                                isLoading={calendar.isLoadingEvents}
                                onDayClick={calendar.setCurrentDate}
                                onEventClick={calendar.handleOpenPanelForEdit}
                            />
                        ) : calendar.viewMode === 'Month' ? (
                            <MonthView
                                currentDate={calendar.currentDate}
                                daysInMonth={calendar.daysInMonthGrid}
                                eventsByDate={calendar.eventsByDate}
                                profile={profile}
                                clients={clients}
                                isLoading={calendar.isLoadingEvents}
                                onDayClick={calendar.handleOpenPanelForAdd}
                                onEventClick={calendar.handleOpenPanelForEdit}
                                onEventDrop={calendar.handleEventDrop}
                            />
                        ) : calendar.viewMode === 'Year' ? (
                            <YearView
                                selectedYear={calendar.selectedYear}
                                eventsByDate={calendar.eventsByDate}
                                profile={profile}
                                clients={clients}
                                onDayClick={calendar.handleOpenPanelForAdd}
                                onEventClick={calendar.handleOpenPanelForEdit}
                            />
                        ) : calendar.viewMode === 'Client' ? (
                            <ClientView
                                projects={projects}
                                clients={clients}
                                profile={profile}
                                onEventClick={calendar.handleOpenPanelForEdit}
                            />
                        ) : (
                            <AgendaView
                                agendaByDate={calendar.agendaByDate}
                                profile={profile}
                                clients={clients}
                                onEventClick={calendar.handleOpenPanelForEdit}
                            />
                        )}
                    </div>
                </div>

                <EventPanel
                    isOpen={calendar.isPanelOpen}
                    mode={calendar.panelMode}
                    selectedEvent={calendar.selectedEvent}
                    eventForm={calendar.eventForm}
                    clients={clients}
                    profile={profile}
                    canDelete={calendar.selectedEvent ? calendar.internalEvents.some(event => event.id === calendar.selectedEvent?.id) : false}
                    canEditProjectNotes={
                        calendar.selectedEvent ? projects.some(project => project.id === calendar.selectedEvent?.id.replace(/-deadline$/, '')) : false
                    }
                    onSaveProjectNotes={calendar.handleProjectNotesSave}
                    onClose={() => calendar.setIsPanelOpen(false)}
                    onSetMode={calendar.setPanelMode}
                    onFormChange={calendar.handleFormChange}
                    onSubmit={calendar.handleFormSubmit}
                    onDelete={calendar.handleDeleteEvent}
                    onNavigateToProject={calendar.handleNavigateToProject}
                    onNavigateToClient={calendar.handleNavigateToClient}
                    onTaskToggle={calendar.handleTaskToggle}
                    onTaskAdd={calendar.handleTaskAdd}
                    onTaskDelete={calendar.handleTaskDelete}
                />
            </div>

            <CalendarStatAndInfoModals
                selectedStatModal={calendar.selectedStatModal}
                onCloseStatModal={() => calendar.setSelectedStatModal(null)}
                isInfoModalOpen={calendar.isInfoModalOpen}
                onCloseInfoModal={() => calendar.setIsInfoModalOpen(false)}
                stats={calendar.stats}
                monthEvents={calendar.monthEvents}
                monthProjectEvents={calendar.monthProjectEvents}
                internalMonthEvents={calendar.internalMonthEvents}
                visibleClientsThisMonth={calendar.visibleClientsThisMonth}
                profile={profile}
                onSelectEvent={calendar.handleOpenPanelForEdit}
                onNavigateToClient={calendar.handleNavigateToClient}
            />
        </div>
    );
};

export default CalendarView;
