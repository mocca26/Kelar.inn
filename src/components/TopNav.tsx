import React from 'react';
import type { ScreenId } from '../types';
import { BrandLogo } from './BrandLogo';
import { Icon } from './Icon';

interface TopNavProps {
  currentScreen: ScreenId;
  cartCount: number;
  unreadNotifications: number;
  onNavigate: (screen: ScreenId) => void;
  onBack: () => void;
  onOpenNotifications: () => void;
}

const SCREEN_TITLES: Partial<Record<ScreenId, { title: string; icon: string }>> = {
  katalog: { title: 'Belanja ATK', icon: 'storefront' },
  print: { title: 'Print Dokumen', icon: 'print' },
  fotokopi: { title: 'Fotokopi Berkas', icon: 'content_copy' },
  laminating: { title: 'Laminating', icon: 'layers' },
  banner: { title: 'Cetak Banner, Poster, Spanduk & Backdrop', icon: 'ad_units' },
  keranjang: { title: 'Keranjang Kamu', icon: 'shopping_cart' },
};

export const TopNav: React.FC<TopNavProps> = ({
  currentScreen,
  cartCount,
  unreadNotifications,
  onNavigate,
  onBack,
  onOpenNotifications,
}) => {
  const isMainTab =
    currentScreen === 'home' || currentScreen === 'riwayat' || currentScreen === 'profil';
  const subHeader = SCREEN_TITLES[currentScreen];
  const isPrintActive =
    currentScreen === 'print' ||
    currentScreen === 'fotokopi' ||
    currentScreen === 'laminating' ||
    currentScreen === 'banner';

  return (
    <>
      {/* Desktop 3-Zone Top Bar */}
      <header className="hidden lg:block sticky top-0 z-40 w-full bg-surface-container-lowest/95 backdrop-blur-md border-b border-surface-container-highest">
        <div className="max-w-6xl mx-auto px-8 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="flex items-center gap-2.5 text-left shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-secondary rounded-xl pr-1 py-0.5"
          >
            <BrandLogo className="w-10 h-10" />
            <div className="flex flex-col leading-none">
              <span className="text-[19px] font-extrabold tracking-tight text-primary-container leading-tight">
                Printil
              </span>
              <span className="text-[11px] font-medium text-on-surface-variant leading-tight whitespace-nowrap">
                Solusi Print &amp; Printilan Kampus
              </span>
            </div>
          </button>

          <nav className="flex items-center gap-4 xl:gap-6 text-[13px] xl:text-sm font-semibold text-on-surface-variant">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                currentScreen === 'home'
                  ? 'border-primary-container text-primary-container'
                  : 'border-transparent hover:text-on-surface'
              }`}
            >
              Beranda
            </button>
            <button
              type="button"
              onClick={() => onNavigate('keranjang')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 ${
                currentScreen === 'keranjang'
                  ? 'border-primary-container text-primary-container'
                  : 'border-transparent hover:text-on-surface'
              }`}
            >
              <span>Keranjang</span>
              {cartCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-md bg-primary-container text-white text-[11px] font-extrabold tabular-nums leading-none">
                  {cartCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('katalog')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                currentScreen === 'katalog'
                  ? 'border-primary-container text-primary-container'
                  : 'border-transparent hover:text-on-surface'
              }`}
            >
              Belanja ATK
            </button>
            <button
              type="button"
              onClick={() => onNavigate('print')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                isPrintActive
                  ? 'border-primary-container text-primary-container'
                  : 'border-transparent hover:text-on-surface'
              }`}
            >
              Layanan Cetak
            </button>
            <button
              type="button"
              onClick={() => onNavigate('riwayat')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                currentScreen === 'riwayat'
                  ? 'border-primary-container text-primary-container'
                  : 'border-transparent hover:text-on-surface'
              }`}
            >
              Riwayat
            </button>
            <button
              type="button"
              onClick={() => onNavigate('profil')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                currentScreen === 'profil'
                  ? 'border-primary-container text-primary-container'
                  : 'border-transparent hover:text-on-surface'
              }`}
            >
              Profil
            </button>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={onOpenNotifications}
              aria-label="Notifikasi"
              className="relative w-10 h-10 rounded-full bg-surface-container-low text-on-surface hover:bg-surface-container transition-colors flex items-center justify-center cursor-pointer"
            >
              <Icon name="notifications" className="text-[20px]" />
              {unreadNotifications > 0 && (
                <span className="absolute top-2 right-2 w-2.5 h-2.5 rounded-full bg-primary-container ring-2 ring-surface" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Top App Bar (Matches Stitch Screens) */}
      <header className="lg:hidden sticky top-0 z-40 flex justify-between items-center w-full px-4 py-3 bg-surface-container-lowest/95 backdrop-blur-md border-b border-surface-container-highest shadow-xs">
        {isMainTab ? (
          <>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="flex items-center gap-2.5 text-left min-w-0 pr-2"
            >
              <BrandLogo className="w-9 h-9 active:scale-95 transition-transform" />
              <div className="flex flex-col min-w-0">
                <span className="text-[18px] font-extrabold text-primary-container tracking-tight leading-none">
                  Printil
                </span>
                <span className="text-[10px] font-medium text-on-surface-variant leading-tight mt-0.5 truncate">
                  Solusi Print &amp; Printilan Kampus
                </span>
              </div>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onOpenNotifications}
                aria-label="Notifikasi"
                className="relative w-10 h-10 rounded-full bg-surface-container-low flex items-center justify-center text-on-surface hover:bg-surface-container active:scale-95 transition-transform"
              >
                <Icon name="notifications" className="text-[20px]" />
                {unreadNotifications > 0 && (
                  <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-primary-container rounded-full ring-2 ring-surface" />
                )}
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={onBack}
                aria-label="Kembali"
                className="w-10 h-10 -ml-1 flex items-center justify-center rounded-full text-on-surface hover:bg-surface-container active:scale-95 transition-transform shrink-0"
              >
                <Icon name="arrow_back" className="text-[22px]" />
              </button>
              {currentScreen === 'banner' ? (
                <div className="w-8 h-8 flex items-center justify-center text-primary-container shrink-0">
                  <svg
                    className="w-5 h-5 text-primary-container"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <rect x="6.5" y="3" width="10" height="18" rx="2" />
                    <line x1="6.5" y1="11.5" x2="16.5" y2="11.5" />
                    <path d="M16.5 9.5 C17.8 9.5 17.8 13.5 16.5 13.5" />
                  </svg>
                </div>
              ) : (
                <Icon
                  name={subHeader?.icon || 'storefront'}
                  className="text-[24px] text-primary-container shrink-0"
                />
              )}
              <h1 className="text-[16px] font-bold text-on-surface tracking-tight leading-tight line-clamp-1">
                {subHeader?.title || 'Printil'}
              </h1>
            </div>

            {currentScreen !== 'keranjang' && (
              <button
                type="button"
                onClick={() => onNavigate('keranjang')}
                aria-label="Keranjang Belanja"
                className="relative w-10 h-10 flex items-center justify-center rounded-full text-primary-container hover:bg-surface-container active:scale-95 transition-transform shrink-0"
              >
                <Icon name="shopping_cart" className="text-[24px]" />
                {cartCount > 0 && (
                  <span className="absolute top-1 right-1 min-w-[18px] h-[18px] px-1 flex items-center justify-center text-[10px] font-bold text-white bg-primary-container rounded-full ring-2 ring-white tabular-nums">
                    {cartCount}
                  </span>
                )}
              </button>
            )}
          </>
        )}
      </header>
    </>
  );
};
