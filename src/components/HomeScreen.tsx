import React, { useState } from 'react';
import type { ActiveOrder, AtkProduct, ScreenId, UserProfile } from '../types';
import { formatRupiah } from '../utils/format';
import { Icon } from './Icon';
import { ProductVisual } from './ProductVisual';

interface HomeScreenProps {
  profile: UserProfile;
  activeOrder: ActiveOrder | null;
  popularProducts: AtkProduct[];
  promoClaimed: boolean;
  onClaimPromo: () => void;
  onNavigate: (screen: ScreenId) => void;
  onSearchSubmit: (query: string) => void;
  onAddAtkToCart: (product: AtkProduct) => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  profile,
  activeOrder,
  popularProducts,
  promoClaimed,
  onClaimPromo,
  onNavigate,
  onSearchSubmit,
  onAddAtkToCart,
}) => {
  const [searchValue, setSearchValue] = useState('');
  const [showQuickFilters, setShowQuickFilters] = useState(false);

  const firstName = profile.name.split(' ')[0] || 'Dimas';

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchSubmit(searchValue.trim());
  };

  const quickServices: {
    id: ScreenId;
    label: string;
    icon: string;
  }[] = [
    { id: 'katalog', label: 'Belanja ATK', icon: 'storefront' },
    { id: 'print', label: 'Print', icon: 'print' },
    { id: 'fotokopi', label: 'Fotokopi', icon: 'content_copy' },
    { id: 'laminating', label: 'Laminating', icon: 'layers' },
    { id: 'banner', label: 'Cetak Banner & Poster', icon: 'ad_units' },
  ];

  return (
    <div className="flex flex-col gap-4 lg:gap-6">
      {/* User Greeting & Student Profile Badge */}
      <section className="flex items-center justify-between pt-1">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('profil')}
            className="relative rounded-full focus-visible:outline-2 focus-visible:outline-secondary cursor-pointer"
          >
            <img
              src={profile.avatarUrl}
              alt={profile.name}
              referrerPolicy="no-referrer"
              className="w-12 h-12 rounded-full object-cover ring-2 ring-offset-2 ring-secondary"
            />
          </button>
          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="text-[17px] lg:text-[22px] font-bold text-on-surface leading-snug">
                Hai, {firstName}!
              </h1>
              <span className="text-base" aria-hidden="true">
                👋
              </span>
            </div>
            <p className="text-xs lg:text-sm text-on-surface-variant font-medium">
              Mahasiswa {profile.department} • {profile.campus}
            </p>
          </div>
        </div>

        <div className="bg-secondary-fixed text-on-secondary-fixed px-3 py-1.5 rounded-full flex items-center gap-1 shrink-0">
          <Icon name="bolt" className="text-[15px] text-secondary" />
          <span className="text-[11px] font-bold whitespace-nowrap">{profile.vipBadge}</span>
        </div>
      </section>

      {/* Instant Search Bar */}
      <section className="relative">
        <form onSubmit={handleSearch} className="relative flex items-center w-full">
          <Icon
            name="search"
            className="absolute left-3.5 text-outline text-[20px] pointer-events-none"
          />
          <input
            type="text"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            placeholder="Cari ATK, print skripsi, bahan maket..."
            className="w-full h-12 pl-10 pr-12 bg-surface-container-lowest text-on-surface placeholder:text-outline text-sm rounded-xl border border-surface-container-highest shadow-xs focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 transition-all"
          />
          <button
            type="button"
            aria-label="Filter Pencarian"
            onClick={() => setShowQuickFilters((prev) => !prev)}
            className="absolute right-2 w-9 h-9 rounded-lg text-primary-container hover:bg-primary-fixed flex items-center justify-center transition-colors cursor-pointer"
          >
            <Icon name="tune" className="text-[20px]" />
          </button>
        </form>

        {showQuickFilters && (
          <div className="mt-2 p-3 rounded-xl bg-surface-container-lowest border border-surface-container-highest shadow-sm flex flex-wrap gap-2">
            {['Foam Board', 'Karton Duplex', 'Print Skripsi', 'Laminating', 'Cetak Poster A1'].map(
              (term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => {
                    if (term === 'Print Skripsi') onNavigate('print');
                    else if (term === 'Laminating') onNavigate('laminating');
                    else if (term === 'Cetak Poster A1') onNavigate('banner');
                    else onSearchSubmit(term);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-surface-container-low hover:bg-surface-container text-xs font-semibold text-on-surface transition-colors cursor-pointer"
                >
                  {term}
                </button>
              )
            )}
          </div>
        )}
      </section>

      {/* Desktop 2-Column Hero Split: Active Delivery Status + Student Promo Banner */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Live Order Status Widget (Active Delivery) */}
        {activeOrder ? (
          <section className="lg:col-span-6 w-full bg-surface-container-lowest rounded-xl p-4 border border-surface-container-highest shadow-xs relative overflow-hidden flex flex-col justify-between">
            <div className="absolute -top-10 -right-10 w-24 h-24 bg-primary-fixed/40 rounded-full blur-xl pointer-events-none" />
            <div className="flex items-start justify-between relative z-10">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-primary-fixed flex items-center justify-center text-primary-container shrink-0">
                  <Icon name="two_wheeler" className="text-[20px]" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs text-on-surface font-bold">
                      Pesanan {activeOrder.id}
                    </span>
                    <span className="text-[10px] font-bold text-primary-container">
                      • Aktif
                    </span>
                  </div>
                  <p className="text-xs text-on-surface-variant line-clamp-1">
                    {activeOrder.title}
                  </p>
                </div>
              </div>
              <span className="text-xs font-extrabold text-primary-container tabular-nums">
                {activeOrder.etaText}
              </span>
            </div>

            <div className="mt-3 pt-3 border-t border-surface-container relative z-10">
              <div className="flex justify-between items-center mb-1.5">
                <span className="text-[11px] text-secondary flex items-center gap-1 font-bold">
                  <Icon name="navigation" className="text-[14px]" />
                  {activeOrder.currentStage >= 4
                    ? 'Sedang Diantar Kurir 🛵'
                    : activeOrder.steps[activeOrder.currentStage - 1]?.title}
                </span>
                <span className="text-[11px] text-on-surface-variant font-semibold">
                  Tahap {activeOrder.currentStage}/5
                </span>
              </div>

              {/* 5-Stage Progress Tracker Bar */}
              <div className="w-full py-2 px-1 flex items-center justify-between relative">
                <div className="absolute left-2 right-2 top-1/2 -translate-y-1/2 h-[3px] bg-surface-container-highest rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary-container transition-all duration-300"
                    style={{ width: `${((activeOrder.currentStage - 1) / 4) * 100}%` }}
                  />
                </div>
                {[1, 2, 3, 4, 5].map((stage) => {
                  const done = stage <= activeOrder.currentStage;
                  return (
                    <div
                      key={stage}
                      className={`relative z-10 w-3.5 h-3.5 rounded-full ring-2 ring-white transition-colors ${
                        done ? 'bg-primary-container' : 'bg-on-surface/80'
                      }`}
                    />
                  );
                })}
              </div>

              <div className="flex justify-between items-center mt-2 text-[11px] text-on-surface-variant">
                <span className="flex items-center gap-1 text-on-surface font-medium truncate">
                  <Icon name="location_on" className="text-[14px] text-tertiary shrink-0" />
                  <span className="truncate">{activeOrder.locationLabel}</span>
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate('riwayat')}
                  className="text-secondary font-bold hover:underline flex items-center gap-0.5 shrink-0 cursor-pointer"
                >
                  <span>Lacak Posisi</span>
                  <Icon name="chevron_right" className="text-[14px]" />
                </button>
              </div>
            </div>
          </section>
        ) : (
          <section className="lg:col-span-6 w-full bg-surface-container-lowest rounded-xl p-4 border border-surface-container-highest shadow-xs flex flex-col justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-tertiary-fixed/50 text-tertiary flex items-center justify-center shrink-0">
                <Icon name="task_alt" className="text-[22px]" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-on-surface">Semua Pesanan Telah Selesai</h2>
                <p className="text-xs text-on-surface-variant">
                  Butuh cetak kilat atau perlengkapan maket mendadak?
                </p>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between pt-3 border-t border-surface-container">
              <span className="text-xs text-outline">Same-Day Kampus UI Depok</span>
              <button
                type="button"
                onClick={() => onNavigate('print')}
                className="text-xs font-bold text-primary-container hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>Mulai Cetak Sekarang</span>
                <Icon name="arrow_forward" className="text-[14px]" />
              </button>
            </div>
          </section>
        )}

        {/* Student Promo Banner */}
        <section className="lg:col-span-6 w-full bg-gradient-to-br from-primary-container to-primary rounded-2xl p-4 lg:p-5 text-white shadow-md relative overflow-hidden flex flex-col justify-between">
          <div className="absolute -right-6 -bottom-6 w-32 h-32 bg-white/10 rounded-full blur-sm pointer-events-none" />
          <div className="relative z-10 flex flex-col justify-between h-full">
            <div>
              <div className="flex items-center gap-1.5 mb-1.5 flex-wrap">
                <span className="bg-white/20 backdrop-blur-md text-white text-[10px] px-2 py-0.5 rounded-full uppercase tracking-wider font-extrabold">
                  PROMO MAHASISWA
                </span>
                <span className="bg-tertiary-fixed text-on-tertiary-fixed text-[10px] px-2 py-0.5 rounded-full font-bold">
                  Diskon 30%
                </span>
              </div>
              <h2 className="text-[17px] lg:text-[19px] font-extrabold text-white leading-tight mt-1">
                Paket Skripsi &amp; Project Hemat
              </h2>
              <p className="text-xs text-white/90 mt-1 max-w-[280px] leading-relaxed">
                Free Ongkir seputar kampus tanpa minimum order untuk tugas mendadak.
              </p>
            </div>
            <div className="mt-3.5 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={onClaimPromo}
                className={`h-9 px-4 rounded-xl text-xs font-bold shadow-sm active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer ${
                  promoClaimed
                    ? 'bg-tertiary-fixed text-on-tertiary-fixed'
                    : 'bg-white text-primary-container hover:bg-orange-50'
                }`}
              >
                <Icon name={promoClaimed ? 'check_circle' : 'arrow_forward'} className="text-[16px]" />
                <span>{promoClaimed ? 'Promo Aktif di Keranjang' : 'Klaim Promo'}</span>
              </button>
              <span className="text-[11px] font-semibold text-white/85 whitespace-nowrap">
                Sisa 3 hari lagi
              </span>
            </div>
          </div>
        </section>
      </div>

      {/* Quick Service Grid (5 Services) */}
      <section className="pt-1">
        <div className="flex items-center justify-between mb-2.5">
          <h2 className="text-[17px] font-bold text-on-surface">Layanan Cepat</h2>
        </div>
        <div className="grid grid-cols-3 lg:grid-cols-5 gap-2.5 lg:gap-3.5">
          {quickServices.map((srv) => (
            <button
              key={srv.id}
              type="button"
              onClick={() => onNavigate(srv.id)}
              className="bg-surface-container-lowest rounded-xl p-3 flex flex-col items-center text-center border border-surface-container-highest shadow-xs active:scale-95 transition-all group hover:border-primary-container cursor-pointer min-h-[104px] justify-center"
            >
              <div className="w-12 h-12 rounded-xl bg-orange-50 flex items-center justify-center text-primary-container mb-2 group-hover:scale-105 transition-transform">
                <Icon name={srv.icon} className="text-[24px]" />
              </div>
              <span className="text-xs text-on-surface leading-tight font-bold">
                {srv.label}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Section: Rekomendasi Populer Mahasiswa */}
      <section className="pt-1">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-[17px] font-bold text-on-surface">Rekomendasi Populer</h2>
            <p className="text-xs text-on-surface-variant">Paling sering dipesan</p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('katalog')}
            className="text-xs font-bold text-secondary hover:underline flex items-center gap-0.5 cursor-pointer"
          >
            <span>Lihat Semua</span>
            <Icon name="chevron_right" className="text-[16px]" />
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
          {popularProducts.map((product) => (
            <article
              key={product.id}
              className="bg-surface-container-lowest rounded-xl p-3 border border-surface-container-highest shadow-xs flex flex-col justify-between group"
            >
              <div className="relative w-full aspect-square rounded-lg overflow-hidden bg-surface-container-low mb-2.5">
                <ProductVisual
                  imageSrc={product.imageSrc}
                  visualType={product.visualType}
                  alt={product.name}
                  iconName={product.iconName}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div>
                <h3 className="text-sm text-on-surface line-clamp-1 leading-tight font-bold">
                  {product.name}
                </h3>
                <p className="text-[11px] text-outline mt-0.5 line-clamp-1">
                  {product.shortDesc}
                </p>
                <div className="flex items-center justify-between mt-2.5 gap-2">
                  <span className="text-sm text-primary-container font-extrabold tabular-nums">
                    {formatRupiah(product.price)}
                  </span>
                  <button
                    type="button"
                    aria-label={`Tambah ${product.name}`}
                    onClick={() => onAddAtkToCart(product)}
                    className="w-9 h-9 rounded-lg bg-primary-container text-white flex items-center justify-center hover:bg-primary active:scale-90 transition-transform shadow-xs cursor-pointer shrink-0"
                  >
                    <Icon name="add" className="text-[18px]" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};
