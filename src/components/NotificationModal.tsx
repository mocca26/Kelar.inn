import React from 'react';
import type { NotificationItem, ScreenId } from '../types';
import { Icon } from './Icon';

interface NotificationModalProps {
  isOpen: boolean;
  notifications: NotificationItem[];
  onClose: () => void;
  onMarkAllRead: () => void;
  onSelectNotification: (notif: NotificationItem) => void;
}

export const NotificationModal: React.FC<NotificationModalProps> = ({
  isOpen,
  notifications,
  onClose,
  onMarkAllRead,
  onSelectNotification,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-surface-container-lowest rounded-t-3xl sm:rounded-2xl border border-surface-container-highest shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-surface-container-highest flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Icon name="notifications" className="text-[20px] text-primary-container" />
            <h2 className="text-[16px] font-bold text-on-surface">Notifikasi Kampus</h2>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onMarkAllRead}
              className="text-xs font-semibold text-secondary hover:underline cursor-pointer"
            >
              Tandai dibaca
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup"
              className="w-8 h-8 rounded-full bg-surface-container-low flex items-center justify-center text-on-surface hover:bg-surface-container cursor-pointer"
            >
              <Icon name="close" className="text-[18px]" />
            </button>
          </div>
        </div>

        <div className="max-h-[65vh] overflow-y-auto divide-y divide-surface-container-low">
          {notifications.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectNotification(item)}
              className={`w-full text-left px-5 py-3.5 hover:bg-surface-container-low transition-colors flex items-start gap-3 cursor-pointer ${
                item.unread ? 'bg-primary-fixed/15' : ''
              }`}
            >
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                  item.unread
                    ? 'bg-primary-fixed text-primary-container'
                    : 'bg-surface-container text-on-surface-variant'
                }`}
              >
                <Icon
                  name={item.targetScreen === 'riwayat' ? 'two_wheeler' : 'local_offer'}
                  className="text-[18px]"
                />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-bold text-on-surface truncate">{item.title}</p>
                  <span className="text-[11px] text-outline shrink-0">{item.time}</span>
                </div>
                <p className="text-xs text-on-surface-variant mt-0.5 leading-relaxed">
                  {item.message}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
