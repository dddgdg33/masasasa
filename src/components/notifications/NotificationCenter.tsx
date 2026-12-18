import React, { useState, useMemo } from 'react';
import {
  Bell,
  BellOff,
  CheckCheck,
  Check,
  Trash2,
  X,
  HeartHandshake,
  CalendarCheck,
  Clock,
  DollarSign,
  Users,
  AlertTriangle,
  ChevronRight,
} from 'lucide-react';
import { Notification, ViewType } from '../../types';

export interface NotificationCenterProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: Notification[];
  onNotificationClick: (notification: Notification) => void;
  onMarkAsRead: (notificationId: string) => void;
  onMarkAllAsRead: () => void;
  onDeleteNotification?: (notificationId: string) => void;
}

type FilterTab = 'all' | 'unread';

interface CategoryConfig {
  label: string;
  /** Chip styling: DESIGN.md section 3.2 tint + high-contrast text */
  badgeBg: string;
  icon: React.ReactNode;
}

/**
 * Format timestamp into human-readable Indonesian relative time
 */
export function formatRelativeTimeIndo(timestamp: string): string {
  try {
    const now = new Date();
    const past = new Date(timestamp);
    const diffInSeconds = Math.max(0, Math.floor((now.getTime() - past.getTime()) / 1000));

    if (diffInSeconds < 45) return 'Baru saja';
    const minutes = Math.floor(diffInSeconds / 60);
    if (minutes < 60) return `${minutes} mnt lalu`;

    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} jam lalu`;

    const days = Math.floor(hours / 24);
    if (days === 1) return 'Kemarin';
    if (days < 7) return `${days} hari lalu`;

    return past.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
    });
  } catch {
    return 'Beberapa saat lalu';
  }
}

/**
 * Get category styling & icon based on notification properties
 */
export function getCategoryConfig(notif: Notification): CategoryConfig {
  const iconKey = notif.icon;
  const titleLower = (notif.title || '').toLowerCase();
  const msgLower = (notif.message || '').toLowerCase();

  // 1. Leads / Calon Pengantin (Primary)
  if (
    iconKey === 'lead' ||
    titleLower.includes('lead') ||
    titleLower.includes('calon pengantin') ||
    msgLower.includes('calon pengantin')
  ) {
    return {
      label: 'LEADS',
      badgeBg: 'bg-modern-primary-light text-brand-text-primary',
      icon: <HeartHandshake className="w-4 h-4" />,
    };
  }

  // 2. Pembayaran / Finance (Success)
  if (
    iconKey === 'payment' ||
    titleLower.includes('bayar') ||
    titleLower.includes('lunas') ||
    titleLower.includes('dp') ||
    msgLower.includes('rp') ||
    msgLower.includes('transfer')
  ) {
    return {
      label: 'PEMBAYARAN',
      badgeBg: 'bg-modern-success-light text-brand-text-primary',
      icon: <DollarSign className="w-4 h-4" />,
    };
  }

  // 3. Booking / Acara (Info)
  if (
    titleLower.includes('booking') ||
    titleLower.includes('jadwal') ||
    titleLower.includes('acara') ||
    notif.link?.view === ViewType.BOOKING
  ) {
    return {
      label: 'BOOKING',
      badgeBg: 'bg-modern-secondary-light text-brand-text-primary',
      icon: <CalendarCheck className="w-4 h-4" />,
    };
  }

  // 4. Pengingat / Deadline (Warning)
  if (
    iconKey === 'deadline' ||
    titleLower.includes('pengingat') ||
    titleLower.includes('deadline') ||
    titleLower.includes('tenggat')
  ) {
    return {
      label: 'PENGINGAT',
      badgeBg: 'bg-modern-warning-light text-brand-text-primary',
      icon: <Clock className="w-4 h-4" />,
    };
  }

  // 5. Peringatan / Warning (Danger)
  if (
    titleLower.includes('peringatan') ||
    titleLower.includes('batal') ||
    titleLower.includes('gagal') ||
    titleLower.includes('ditolak')
  ) {
    return {
      label: 'PERINGATAN',
      badgeBg: 'bg-modern-error-light text-brand-text-primary',
      icon: <AlertTriangle className="w-4 h-4" />,
    };
  }

  // 6. Aktivitas Tim / Feedback / Komentar (Violet)
  if (
    iconKey === 'feedback' ||
    iconKey === 'comment' ||
    titleLower.includes('tim') ||
    titleLower.includes('feedback') ||
    titleLower.includes('ulasan')
  ) {
    return {
      label: 'TIM & ULASAN',
      badgeBg: 'bg-modern-violet-light text-brand-text-primary',
      icon: <Users className="w-4 h-4" />,
    };
  }

  // Default / Umum (Netral)
  return {
    label: 'INFO',
    badgeBg: 'bg-brand-bg text-brand-text-primary',
    icon: <Bell className="w-4 h-4" />,
  };
}

export const NotificationCenter: React.FC<NotificationCenterProps> = ({
  isOpen,
  onClose,
  notifications,
  onNotificationClick,
  onMarkAsRead,
  onMarkAllAsRead,
  onDeleteNotification,
}) => {
  const [activeTab, setActiveTab] = useState<FilterTab>('all');

  const unreadNotifications = useMemo(
    () => notifications.filter((n) => !n.isRead),
    [notifications]
  );

  const displayedNotifications = useMemo(() => {
    if (activeTab === 'unread') {
      return unreadNotifications;
    }
    return notifications;
  }, [activeTab, unreadNotifications, notifications]);

  if (!isOpen) return null;

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-xs z-[70] sm:hidden transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Main Notification Container (Desktop Popover / Mobile Top Dropdown) */}
      <div
        role="dialog"
        aria-label="Panel Notifikasi Masa Poto"
        className="
          fixed sm:absolute
          inset-x-0 top-[calc(4rem_+_var(--safe-area-inset-top))] sm:bottom-auto sm:top-full sm:right-0 sm:left-auto
          mt-0 sm:mt-2
          w-full sm:w-[420px] max-w-[100vw] sm:max-w-none
          max-h-[calc(100dvh_-_4rem_-_var(--safe-area-inset-top))] sm:max-h-[580px]
          bg-brand-surface
          border-x border-b sm:border border-brand-border
          rounded-b-2xl sm:rounded-2xl
          shadow-2xl
          z-[75] sm:z-[65]
          flex flex-col
          overflow-hidden
          animate-slide-down
        "
        style={{
          paddingBottom: 'calc(env(safe-area-inset-bottom, 0px))',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Panel */}
        <div className="px-4 py-3.5 sm:px-5 sm:py-4 border-b border-brand-border bg-brand-surface/95 backdrop-blur-md flex-shrink-0">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-brand-accent-dark text-white flex items-center justify-center shadow-md">
                <Bell className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-brand-text-primary tracking-tight">
                    Notifikasi
                  </h3>
                  {unreadNotifications.length > 0 && (
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold bg-brand-accent-dark text-white">
                      {unreadNotifications.length} baru
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-brand-text-secondary">
                  Pemberitahuan aktivitas & pembaruan bisnis
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              {unreadNotifications.length > 0 && (
                <button
                  type="button"
                  onClick={onMarkAllAsRead}
                  title="Tandai semua sudah dibaca"
                  className="
                    inline-flex items-center gap-1.5
                    px-2.5 py-1.5
                    text-xs font-semibold
                    text-brand-accent-dark
                    hover:bg-brand-accent/10
                    rounded-lg
                    transition-colors
                    cursor-pointer
                  "
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Tandai Dibaca</span>
                </button>
              )}

              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup panel notifikasi"
                className="
                  p-1.5
                  text-brand-text-secondary hover:text-brand-text-primary
                  hover:bg-brand-bg
                  rounded-lg
                  transition-colors
                  cursor-pointer
                "
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Filter Tabs: Semua & Belum Dibaca */}
          <div className="flex items-center gap-1.5 p-1 bg-brand-bg rounded-xl">
            <button
              type="button"
              onClick={() => setActiveTab('all')}
              className={`
                flex-1 py-1.5 px-3 rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-1.5
                ${
                  activeTab === 'all'
                    ? 'bg-brand-surface text-brand-text-primary shadow-xs'
                    : 'text-brand-text-secondary hover:text-brand-text-primary'
                }
              `}
            >
              <span>Semua</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-brand-border font-semibold">
                {notifications.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('unread')}
              className={`
                flex-1 py-1.5 px-3 rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-1.5
                ${
                  activeTab === 'unread'
                    ? 'bg-brand-surface text-brand-accent-dark shadow-xs'
                    : 'text-brand-text-secondary hover:text-brand-text-primary'
                }
              `}
            >
              <span>Belum Dibaca</span>
              {unreadNotifications.length > 0 && (
                <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-brand-accent-dark text-white font-bold">
                  {unreadNotifications.length}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Notifications Scrollable List */}
        <div
          className="
            flex-1
            overflow-y-auto
            divide-y divide-brand-border
            overscroll-contain
          "
          style={{ WebkitOverflowScrolling: 'touch' }}
        >
          {displayedNotifications.length === 0 ? (
            /* Empty State */
            <div className="py-12 px-6 text-center flex flex-col items-center justify-center">
              <div className="w-14 h-14 rounded-2xl bg-brand-bg flex items-center justify-center text-brand-text-secondary mb-3.5">
                <BellOff className="w-6 h-6 stroke-[1.75]" />
              </div>
              <h4 className="text-sm font-bold text-brand-text-primary mb-1">
                {activeTab === 'unread' ? 'Semua notifikasi sudah dibaca' : 'Belum ada notifikasi'}
              </h4>
              <p className="text-xs text-brand-text-secondary max-w-xs leading-relaxed">
                {activeTab === 'unread'
                  ? 'Bagus! Anda telah menyelesaikan semua pembaruan notifikasi.'
                  : 'Aktivitas calon pengantin baru, booking, dan pembayaran akan muncul di sini secara otomatis.'}
              </p>
              {activeTab === 'unread' && notifications.length > 0 && (
                <button
                  type="button"
                  onClick={() => setActiveTab('all')}
                  className="mt-4 px-3.5 py-1.5 rounded-lg text-xs font-bold text-white bg-brand-accent-dark hover:bg-brand-accent-hover transition-colors cursor-pointer"
                >
                  Lihat Riwayat Semua Notifikasi
                </button>
              )}
            </div>
          ) : (
            displayedNotifications.map((notif) => {
              const cat = getCategoryConfig(notif);
              const relativeTime = formatRelativeTimeIndo(notif.timestamp);

              return (
                <div
                  key={notif.id}
                  onClick={() => onNotificationClick(notif)}
                  className={`
                    group relative
                    p-3.5 sm:p-4
                    flex items-start gap-3.5
                    cursor-pointer
                    transition-colors duration-[var(--dur-fast)] ease-[var(--ease-out)]
                    ${
                      !notif.isRead
                        ? 'bg-brand-surface hover:bg-brand-accent/10'
                        : 'bg-brand-surface hover:bg-brand-bg'
                    }
                  `}
                >
                  {/* Left Unread Indicator Accent Bar */}
                  {!notif.isRead && (
                    <div className="absolute left-0 top-3 bottom-3 w-1 bg-brand-accent-dark rounded-r-full" />
                  )}

                  {/* Category Icon Container */}
                  <div
                    className="
                      w-9 h-9 sm:w-10 sm:h-10 rounded-xl
                      flex items-center justify-center
                      flex-shrink-0 mt-0.5
                      bg-brand-accent-dark text-white
                    "
                  >
                    {cat.icon}
                  </div>

                  {/* Body Content */}
                  <div className="flex-1 min-w-0 pr-1">
                    {/* Top Row: Category Chip & Time */}
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span
                        className={`
                          inline-flex items-center
                          px-2 py-0.5
                          rounded-md
                          text-[10px] font-bold tracking-wide uppercase
                          ${cat.badgeBg}
                        `}
                      >
                        {cat.label}
                      </span>

                      <span className="text-[11px] font-medium text-brand-text-secondary whitespace-nowrap">
                        {relativeTime}
                      </span>
                    </div>

                    {/* Notification Title */}
                    <h5
                      className={`
                        text-xs sm:text-sm leading-snug mb-1
                        ${
                          !notif.isRead
                            ? 'font-bold text-brand-text-primary'
                            : 'font-semibold text-brand-text-secondary'
                        }
                      `}
                    >
                      {notif.title}
                    </h5>

                    {/* Notification Message (Max 2 lines) */}
                    <p className="text-xs text-brand-text-secondary leading-relaxed line-clamp-2">
                      {notif.message}
                    </p>

                    {/* Link Indicator Footer */}
                    {notif.link && (
                      <div className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-brand-accent-dark group-hover:underline">
                        <span>Buka Halaman</span>
                        <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                      </div>
                    )}
                  </div>

                  {/* Right Action Icons (Hover on Desktop, Clean Dots on Mobile) */}
                  <div
                    className="flex flex-col items-end gap-1.5 flex-shrink-0 pt-0.5"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {/* Unread Dot */}
                    {!notif.isRead ? (
                      <span
                        title="Belum dibaca"
                        className="w-2.5 h-2.5 rounded-full bg-brand-accent-dark ring-4 ring-brand-accent/20"
                      />
                    ) : null}

                    {/* Hover Quick Action Buttons */}
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
                      {!notif.isRead && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onMarkAsRead(notif.id);
                          }}
                          title="Tandai dibaca"
                          className="p-1 rounded-md text-brand-text-secondary hover:text-brand-text-primary hover:bg-brand-bg transition-colors cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {onDeleteNotification && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteNotification(notif.id);
                          }}
                          title="Hapus notifikasi"
                          className="p-1 rounded-md text-brand-text-secondary hover:text-brand-text-primary hover:bg-brand-bg transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer info */}
        <div className="px-4 py-2.5 bg-brand-bg border-t border-brand-border text-center flex-shrink-0">
          <p className="text-[11px] text-brand-text-secondary">
            Terhubung ke Supabase Realtime &amp; Web Push Notification
          </p>
        </div>
      </div>
    </>
  );
};

export default NotificationCenter;
