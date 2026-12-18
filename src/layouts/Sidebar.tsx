import React, { useMemo, useEffect } from 'react';
import { ViewType, User, Profile } from '../types';
import { Link as LinkIcon } from 'lucide-react';
import {
  HomeIcon,
  UsersIcon,
  CalendarIcon,
  DollarSignIcon,
  PackageIcon,
  SettingsIcon,
  TargetIcon,
  ClipboardListIcon,
  FileTextIcon,
  ChartPieIcon,
  LightbulbIcon,
  ImageIcon,
  UserCircleIcon,
  BookOpenIcon,
} from '../constants';

interface SidebarProps {
  activeView: ViewType;
  setActiveView: (view: ViewType) => void;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  currentUser: User | null;
  profile: Profile;
}

interface NavMenuItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  view: ViewType;
  section?: string;
}

/**
 * 4 Core Business Pillars Navigation
 * 1. IKHTISAR & AGENDA: Dashboard, Kalender
 * 2. BISNIS & KLIEN: Pengantin (Data, Calon, Booking, Kontrak, Testimoni)
 * 3. PRODUKSI: Acara Pernikahan (Direct Project Access!)
 * 4. KEUANGAN & PENGATURAN: Keuangan, Produk & Layanan, Pengaturan
 */
const NAV_MENUS: NavMenuItem[] = [
  // BERANDA
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: HomeIcon,
    view: ViewType.DASHBOARD,
    section: 'Beranda',
  },
  {
    id: 'kalender',
    label: 'Kalender',
    icon: CalendarIcon,
    view: ViewType.CALENDAR,
  },
  // BISNIS & OPERASIONAL
  {
    id: 'calon_pengantin',
    label: 'Calon Pengantin',
    icon: TargetIcon,
    view: ViewType["Calon Pengantin"],
    section: 'Bisnis & Operasional',
  },
  {
    id: 'booking',
    label: 'Data Booking',
    icon: ClipboardListIcon,
    view: ViewType.BOOKING,
  },
  {
    id: 'client_reports',
    label: 'KPI & Testimoni',
    icon: ChartPieIcon,
    view: ViewType.CLIENT_REPORTS,
  },
  {
    id: 'clients',
    label: 'Data Pengantin',
    icon: UsersIcon,
    view: ViewType.CLIENTS,
  },

  // KEUANGAN
  {
    id: 'finance',
    label: 'Arus Kas',
    icon: DollarSignIcon,
    view: ViewType.FINANCE,
    section: 'Keuangan',
  },
  {
    id: 'invoices',
    label: 'Pembayaran & Invoice',
    icon: FileTextIcon,
    view: ViewType.INVOICES,
  },

  // PACKAGE VEDNOR
  {
    id: 'packages',
    label: 'Paket & Layanan',
    icon: PackageIcon,
    view: ViewType.PACKAGES,
    section: 'Produk & Katalog',
  },
  {
    id: 'package_catalog',
    label: 'Katalog Paket',
    icon: BookOpenIcon,
    view: ViewType.PACKAGE_CATALOG,
  },
  {
    id: 'promo_codes',
    label: 'Promo & Katalog',
    icon: LightbulbIcon,
    view: ViewType.PROMO_CODES,
  },
  {
    id: 'gallery',
    label: 'Pricelist Publik',
    icon: ImageIcon,
    view: ViewType.GALLERY,
  },

  // PENGATURAN
  {
    id: 'vendor_profile',
    label: 'Profil Vendor',
    icon: UserCircleIcon,
    view: ViewType.VENDOR_PROFILE,
    section: 'Pengaturan',
  },
  {
    id: 'bio_links',
    label: 'Link Publik',
    icon: LinkIcon,
    view: ViewType.BIO_LINKS,
  },
  {
    id: 'settings',
    label: 'Pengaturan Sistem',
    icon: SettingsIcon,
    view: ViewType.SETTINGS,
  },
];

const Sidebar: React.FC<SidebarProps> = React.memo(({
  activeView,
  setActiveView,
  isOpen,
  setIsOpen,
  currentUser,
  profile,
}) => {
  // Compute user permissions (Admin gets full access, Member gets configured permissions)
  const userPermissions = useMemo(() => {
    if (!currentUser) return new Set<ViewType>();
    if (currentUser.role === 'Admin') {
      return new Set(Object.values(ViewType));
    }
    return new Set(currentUser.permissions || []);
  }, [currentUser]);

  // Filter menus based on user role & permissions
  const visibleMenus = useMemo(
    () => NAV_MENUS.filter(menu => userPermissions.has(menu.view)),
    [userPermissions]
  );

  // Handle menu navigation
  const handleStandaloneClick = (view: ViewType) => {
    React.startTransition(() => {
      setActiveView(view);
    });
    setIsOpen(false); // Auto-close on mobile
  };

  // Handle scroll lock when sidebar is open on mobile
  useEffect(() => {
    if (isOpen && window.innerWidth < 1280) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  return (
    <>
      {/* Mobile Backdrop */}
      <div
        className={`
          fixed inset-0 
          bg-black/50 
          backdrop-blur-sm
          z-[45]
          xl:hidden 
          transition-opacity duration-[var(--dur-base)] ease-[var(--ease-out)]
          ${isOpen ? 'opacity-100 visible' : 'opacity-0 invisible'}
        `}
        onClick={() => setIsOpen(false)}
        aria-hidden="true"
      />

      {/* Sidebar Container */}
      <aside
        id="sidebar"
        className={`
          fixed xl:fixed 
          inset-y-0 left-0 
          w-72 sm:w-80 xl:w-64
          bg-brand-surface 
          flex-col flex-shrink-0 flex 
          z-[50]
          transform transition-transform duration-[var(--dur-slow)] ease-[var(--ease-drawer)]
          xl:translate-x-0
          border-r border-brand-border/50
          shadow-xl xl:shadow-none
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
        style={{
          paddingTop: 'var(--safe-area-inset-top, 0px)',
          paddingBottom: 'var(--safe-area-inset-bottom, 0px)',
          paddingLeft: 'var(--safe-area-inset-left, 0px)',
        }}
        aria-label="Navigasi Utama"
      >
        {/* Header with Logo */}
        <div className="
          h-16 sm:h-20 
          flex items-center 
          px-4 sm:px-6 
          border-b border-brand-border/50
          bg-brand-surface
        ">
          <div className="flex items-center gap-3">
            <div className="
              w-10 h-10 
              rounded-xl 
              bg-brand-surface
              flex items-center justify-center
              shadow-sm
              overflow-hidden
            ">
              {profile?.logoBase64 ? (
                <img
                  src={profile.logoBase64}
                  alt={profile.companyName || "Company Logo"}
                  width="40"
                  height="40"
                  decoding="async"
                  className="w-full h-full object-cover" />
              ) : (
                <img
                  src="/assets/images/logos/logoIcon.svg"
                  alt="Masa Poto Logo"
                  width="32"
                  height="32"
                  decoding="async"
                  className="w-8 h-8 object-contain" />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <span className="
                text-lg sm:text-xl 
                font-extrabold 
                text-brand-text-light
                select-none
                tracking-tight
                truncate
                block
              ">
                {profile?.companyName || 'Masa Poto'}
              </span>
            </div>
          </div>
        </div>

        {/* Navigation List */}
        <nav
          className="
            flex-1 
            px-3 sm:px-4 
            py-4 sm:py-6 
            overflow-y-auto 
            overscroll-contain
          "
          style={{ WebkitOverflowScrolling: 'touch' }}
        >
          <ul className="space-y-1.5">
            {visibleMenus.map((menu, idx) => {
              const Icon = menu.icon;
              const sectionHeader = menu.section ? (
                <li key={`section-${menu.id}`} className={`${idx === 0 ? 'pt-0' : 'pt-4'} pb-1 px-3`}>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-brand-text-secondary select-none">
                    {menu.section}
                  </p>
                </li>
              ) : null;

              const isActive = activeView === menu.view;

              return (
                <React.Fragment key={menu.id}>
                  {sectionHeader}
                  <li>
                    <button
                      type="button"
                      onClick={() => handleStandaloneClick(menu.view)}
                      aria-current={isActive ? 'page' : undefined}
                      className={`
                        w-full flex items-center 
                        px-3.5 sm:px-4 
                        py-2.5 sm:py-3 
                        text-sm font-semibold 
                        rounded-xl 
                        transition-colors duration-[var(--dur-fast)] ease-[var(--ease-out)]
                        group
                        relative
                        overflow-hidden
                        min-h-[44px]
                        cursor-pointer
                        text-left
                        ${isActive
                          ? 'bg-brand-accent-dark text-white shadow-xs font-bold'
                          : 'text-brand-text-primary hover:bg-brand-accent/10 active:bg-brand-accent/10'
                        }
                      `}
                    >
                      {/* Icon */}
                      <div className="w-5 sm:w-6 mr-3 flex-shrink-0 flex items-center justify-center">
                        <Icon className={`
                          w-5 h-5
                          transition-colors duration-[var(--dur-fast)] ease-[var(--ease-out)]
                          ${isActive ? 'text-white' : 'text-brand-text-secondary group-hover:text-brand-accent'}
                        `} />
                      </div>

                      {/* Label */}
                      <span className="flex-1 truncate leading-tight">
                        {menu.label}
                      </span>

                      {/* Active Indicator */}
                      {isActive && (
                        <div className="w-1.5 h-5 bg-white/40 rounded-full flex-shrink-0 ml-2" />
                      )}
                    </button>
                  </li>
                </React.Fragment>
              );
            })}
          </ul>
        </nav>

      </aside>

      <style>{`
        /* Enhanced scrollbar for navigation, scoped to sidebar only */
        #sidebar nav::-webkit-scrollbar {
          width: 5px;
        }
        #sidebar nav::-webkit-scrollbar-track {
          background: transparent;
        }
        #sidebar nav::-webkit-scrollbar-thumb {
          background: var(--color-border, rgba(150, 150, 150, 0.2));
          border-radius: 3px;
        }
        #sidebar nav::-webkit-scrollbar-thumb:hover {
          background: var(--color-text-secondary, rgba(150, 150, 150, 0.4));
        }

        /* iOS momentum scrolling */
        @supports (-webkit-touch-callout: none) {
          #sidebar nav {
            -webkit-overflow-scrolling: touch;
          }
        }
      `}</style>
    </>
  );
});

export default Sidebar;
