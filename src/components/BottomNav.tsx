import React from 'react';
import type { ScreenId } from '../types';
import { Icon } from './Icon';

interface BottomNavProps {
  currentScreen: ScreenId;
  cartCount: number;
  hasActiveOrder: boolean;
  onNavigate: (screen: ScreenId) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  currentScreen,
  cartCount,
  hasActiveOrder,
  onNavigate,
}) => {
  const showBottomNav =
    currentScreen === 'home' ||
    currentScreen === 'keranjang' ||
    currentScreen === 'riwayat' ||
    currentScreen === 'profil';

  if (!showBottomNav) return null;

  const items: { id: ScreenId; label: string; icon: string; badge?: number; dot?: boolean }[] = [
    { id: 'home', label: 'Beranda', icon: 'home' },
    { id: 'keranjang', label: 'Keranjang', icon: 'shopping_cart', badge: cartCount },
    { id: 'riwayat', label: 'Riwayat', icon: 'receipt_long', dot: hasActiveOrder },
    { id: 'profil', label: 'Profil', icon: 'person' },
  ];

  return (
    <nav
      aria-label="Navigasi Utama"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-50 flex justify-around items-center w-full max-w-lg mx-auto px-2 py-2 bg-surface-container-lowest/95 backdrop-blur-md border-t border-surface-container-highest shadow-lg"
    >
      {items.map((item) => {
        const isActive = currentScreen === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onNavigate(item.id)}
            className={`relative flex flex-col items-center justify-center min-h-[44px] min-w-[64px] py-1 px-3 rounded-full active:scale-95 transition-transform duration-150 ${
              isActive
                ? 'text-primary-container font-bold bg-primary-fixed'
                : 'text-on-surface-variant font-medium hover:text-primary'
            }`}
          >
            <Icon name={item.icon} filled={isActive} className="text-[20px]" />
            {item.badge !== undefined && item.badge > 0 && !isActive && (
              <span className="absolute top-0.5 right-3 min-w-[16px] h-4 px-1 rounded-full bg-primary-container text-white text-[9px] font-bold flex items-center justify-center ring-1 ring-white tabular-nums">
                {item.badge}
              </span>
            )}
            {item.dot && !isActive && (
              <span className="absolute top-1 right-4 w-2 h-2 rounded-full bg-primary-container ring-1 ring-white" />
            )}
            <span className="text-[10px] leading-[14px] tracking-[0.04em] font-bold mt-0.5 whitespace-nowrap">
              {item.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
};
