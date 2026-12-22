import React from 'react';
import {
    FileTextIcon, ClipboardListIcon, CreditCardIcon, TrendingUpIcon,
    BarChart2Icon
} from '../../../constants';

export type FinanceMainTabId = 'transactions' | 'pockets' | 'cards' | 'cashflow' | 'laporan';

interface FinanceTabsProps {
    activeTab: string;
    setActiveTab: (tab: FinanceMainTabId) => void;
}

const FINANCE_TABS: { id: FinanceMainTabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'transactions', label: 'Transaksi', icon: FileTextIcon },
    { id: 'pockets', label: 'Kantong', icon: ClipboardListIcon },
    { id: 'cards', label: 'Kartu', icon: CreditCardIcon },
    { id: 'cashflow', label: 'Arus Kas', icon: TrendingUpIcon },
    { id: 'laporan', label: 'Laporan', icon: BarChart2Icon },
];

export const FinanceTabs: React.FC<FinanceTabsProps> = ({
    activeTab,
    setActiveTab
}) => {
    const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
        if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
        event.preventDefault();
        const nextIndex = event.key === 'ArrowRight'
            ? (index + 1) % FINANCE_TABS.length
            : (index - 1 + FINANCE_TABS.length) % FINANCE_TABS.length;
        setActiveTab(FINANCE_TABS[nextIndex].id);
        const nextButton = event.currentTarget
            .closest('[role="tablist"]')
            ?.querySelector<HTMLButtonElement>(`#finance-tab-${FINANCE_TABS[nextIndex].id}`);
        nextButton?.focus();
    };

    return (
        <div
            role="tablist"
            aria-label="Navigasi halaman keuangan"
            className="scrollbar-hide flex w-full flex-nowrap items-center gap-1 overflow-x-auto rounded-2xl border border-[#EAEFF4] bg-white p-2 shadow-sm sm:flex-wrap sm:gap-2 sm:overflow-visible"
        >
            {FINANCE_TABS.map((tab, index) => {
                const isActive = activeTab === tab.id;
                const Icon = tab.icon;
                return (
                    <button
                        key={tab.id}
                        id={`finance-tab-${tab.id}`}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        tabIndex={isActive ? 0 : -1}
                        onClick={() => setActiveTab(tab.id)}
                        onKeyDown={event => handleKeyDown(event, index)}
                        className={`
                            inline-flex min-h-[44px] shrink-0 items-center gap-2 whitespace-nowrap
                            rounded-xl px-3 py-2 text-xs font-bold sm:px-4 sm:py-2.5 sm:text-sm
                            transition-[background-color,color,box-shadow,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]
                            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5D87FF]/50 focus-visible:ring-offset-2
                            active:scale-[0.97]
                            ${isActive
                                ? 'bg-[#5D87FF] text-white shadow-sm'
                                : 'text-[#5A6A85] hover:bg-[#F4F6F9] hover:text-[#2A3547]'
                            }
                        `}
                    >
                        <Icon className="h-4 w-4 shrink-0" />
                        {tab.label}
                    </button>
                );
            })}
        </div>
    );
};
