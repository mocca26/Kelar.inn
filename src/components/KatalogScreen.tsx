import React, { useMemo, useState } from 'react';
import type { AtkCartItem, AtkCategory, AtkProduct, ScreenId } from '../types';
import { formatRupiah } from '../utils/format';
import { Icon } from './Icon';
import { ProductVisual } from './ProductVisual';

interface KatalogScreenProps {
  products: AtkProduct[];
  atkCart: AtkCartItem[];
  initialSearchQuery?: string;
  onAddAtkToCart: (product: AtkProduct) => void;
  onUpdateAtkQty: (productId: string, delta: number) => void;
  onNavigate: (screen: ScreenId) => void;
}

type SortOption = 'Terlaris' | 'Harga Terendah' | 'Harga Tertinggi' | 'Rating Tertinggi';

const CATEGORIES: { label: AtkCategory; icon?: string; iconColor?: string }[] = [
  { label: 'Semua' },
  { label: 'ATK Harian', icon: 'edit', iconColor: 'text-secondary' },
  { label: 'Bahan Maket & Seni', icon: 'architecture', iconColor: 'text-primary' },
  { label: 'Kertas & Buku', icon: 'menu_book', iconColor: 'text-tertiary' },
  { label: 'Peralatan Gambar', icon: 'draw', iconColor: 'text-secondary-container' },
];

export const KatalogScreen: React.FC<KatalogScreenProps> = ({
  products,
  atkCart,
  initialSearchQuery = '',
  onAddAtkToCart,
  onUpdateAtkQty,
  onNavigate,
}) => {
  const [searchQuery, setSearchQuery] = useState(initialSearchQuery);
  const [selectedCategory, setSelectedCategory] = useState<AtkCategory>('Semua');
  const [sortBy, setSortBy] = useState<SortOption>('Terlaris');
  const [sortOpen, setSortOpen] = useState(false);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = products.filter((p) => {
      const matchesCat = selectedCategory === 'Semua' || p.category === selectedCategory;
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.shortDesc.toLowerCase().includes(q) ||
        p.spec.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });

    if (sortBy === 'Harga Terendah') {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (sortBy === 'Harga Tertinggi') {
      list = [...list].sort((a, b) => b.price - a.price);
    } else if (sortBy === 'Rating Tertinggi') {
      list = [...list].sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
    } else {
      list = [...list].sort((a, b) => (b.isBestSeller ? 1 : 0) - (a.isBestSeller ? 1 : 0) || b.reviewCount - a.reviewCount);
    }
    return list;
  }, [products, searchQuery, selectedCategory, sortBy]);

  const totalAtkCount = atkCart.reduce((sum, item) => sum + item.quantity, 0);
  const totalAtkPrice = atkCart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  return (
    <div className="flex flex-col gap-3.5 pb-28 lg:pb-8">
      {/* Search Bar */}
      <div className="relative w-full">
        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-outline">
          <Icon name="search" className="text-[20px]" />
        </div>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Cari foam board, cutter, balsa, kertas..."
          className="w-full h-12 pl-10 pr-10 text-sm bg-surface-container-lowest rounded-xl border border-surface-container-highest placeholder:text-outline focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary-fixed text-on-surface transition-all shadow-xs"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            aria-label="Hapus Pencarian"
            className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-outline hover:text-on-surface cursor-pointer"
          >
            <Icon name="close" className="text-[18px]" />
          </button>
        )}
      </div>

      {/* Category Filter Chips */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 lg:mx-0 lg:px-0 py-1">
        {CATEGORIES.map((cat) => {
          const isActive = selectedCategory === cat.label;
          return (
            <button
              key={cat.label}
              type="button"
              onClick={() => setSelectedCategory(cat.label)}
              className={`whitespace-nowrap shrink-0 px-3.5 py-2 rounded-full text-xs font-semibold flex items-center gap-1.5 active:scale-95 transition-all cursor-pointer ${
                isActive
                  ? 'bg-on-surface text-surface-container-lowest shadow-xs'
                  : 'bg-surface-container-lowest text-on-surface-variant border border-surface-container-highest hover:bg-surface-container'
              }`}
            >
              {cat.icon && (
                <Icon
                  name={cat.icon}
                  className={`text-[16px] ${isActive ? 'text-white' : cat.iconColor || ''}`}
                />
              )}
              <span>{cat.label}</span>
            </button>
          );
        })}
      </div>

      {/* Filter & Sort Bar */}
      <div className="flex items-center justify-between gap-2 pt-0.5">
        <div className="relative">
          <button
            type="button"
            onClick={() => setSortOpen((prev) => !prev)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-surface-container-lowest border border-surface-container-highest text-xs text-on-surface shadow-2xs active:scale-95 transition-transform cursor-pointer"
          >
            <span>
              Urutkan: <strong>{sortBy}</strong>
            </span>
            <Icon name="arrow_drop_down" className="text-[18px]" />
          </button>

          {sortOpen && (
            <div className="absolute left-0 mt-1.5 w-48 bg-surface-container-lowest rounded-xl border border-surface-container-highest shadow-lg py-1 z-30">
              {(['Terlaris', 'Harga Terendah', 'Harga Tertinggi', 'Rating Tertinggi'] as SortOption[]).map(
                (opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      setSortBy(opt);
                      setSortOpen(false);
                    }}
                    className={`w-full text-left px-3.5 py-2 text-xs hover:bg-surface-container transition-colors cursor-pointer ${
                      sortBy === opt ? 'font-bold text-primary-container' : 'text-on-surface'
                    }`}
                  >
                    {opt}
                  </button>
                )
              )}
            </div>
          )}
        </div>

        <span className="text-xs text-outline font-medium tabular-nums">
          {filteredProducts.length} produk tersedia
        </span>
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="bg-surface-container-lowest rounded-2xl border border-surface-container-highest p-8 text-center space-y-2">
          <Icon name="search_off" className="text-[36px] text-outline" />
          <p className="text-sm font-bold text-on-surface">Produk tidak ditemukan</p>
          <p className="text-xs text-on-surface-variant">
            Coba kata kunci lain atau pilih kategori Semua.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('Semua');
            }}
            className="mt-2 px-4 py-2 rounded-xl bg-primary-fixed text-primary-container text-xs font-bold cursor-pointer"
          >
            Reset Filter
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
          {filteredProducts.map((product) => {
            const inCart = atkCart.find((item) => item.productId === product.id);
            return (
              <article
                key={product.id}
                className="bg-surface-container-lowest rounded-xl border border-surface-container-highest p-2.5 lg:p-3 flex flex-col justify-between shadow-xs relative group"
              >
                <div className="relative w-full aspect-square bg-surface-container-low rounded-lg overflow-hidden mb-2.5 flex items-center justify-center">
                  <ProductVisual
                    imageSrc={product.imageSrc}
                    visualType={product.visualType}
                    alt={product.name}
                    iconName={product.iconName}
                    className="w-full h-full object-cover transition-transform group-hover:scale-105 duration-300"
                  />
                  {product.isBestSeller && (
                    <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded text-[10px] font-bold bg-primary-container text-white uppercase tracking-wider shadow-2xs">
                      Terlaris
                    </span>
                  )}
                </div>

                <div className="flex flex-col flex-1">
                  <div className="flex items-center gap-1 mb-1">
                    <Icon name="star" filled className="text-[14px] text-primary" />
                    <span className="text-[11px] text-on-surface font-bold tabular-nums">
                      {product.rating.toFixed(1)}
                    </span>
                    <span className="text-[10px] text-outline tabular-nums">
                      ({product.reviewCount})
                    </span>
                  </div>

                  <h3 className="text-xs lg:text-[13px] font-semibold text-on-surface line-clamp-2 leading-snug">
                    {product.name}
                  </h3>
                  <p className="text-[11px] text-outline mt-0.5 line-clamp-1">
                    {product.shortDesc}
                  </p>

                  <div className="mt-auto pt-2.5 flex items-center justify-between gap-1">
                    <div>
                      <span className="text-[9px] text-outline block -mb-0.5">
                        {product.unitLabel || 'Harga'}
                      </span>
                      <span className="text-[15px] text-primary font-bold tabular-nums">
                        {formatRupiah(product.price)}
                      </span>
                    </div>

                    {inCart ? (
                      <div className="flex items-center gap-1 bg-primary-fixed/60 rounded-lg p-0.5 border border-primary-fixed-dim">
                        <button
                          type="button"
                          aria-label={`Kurangi ${product.name}`}
                          onClick={() => onUpdateAtkQty(product.id, -1)}
                          className="w-7 h-7 rounded-md bg-white text-primary-container flex items-center justify-center active:scale-90 transition-transform cursor-pointer"
                        >
                          <Icon name="remove" className="text-[14px]" />
                        </button>
                        <span className="w-5 text-center text-xs font-bold text-primary-container tabular-nums">
                          {inCart.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label={`Tambah ${product.name}`}
                          onClick={() => onUpdateAtkQty(product.id, 1)}
                          className="w-7 h-7 rounded-md bg-primary-container text-white flex items-center justify-center active:scale-90 transition-transform cursor-pointer"
                        >
                          <Icon name="add" className="text-[14px]" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        aria-label={`Tambah ${product.name} ke Keranjang`}
                        onClick={() => onAddAtkToCart(product)}
                        className="w-9 h-9 rounded-lg bg-primary-container text-white flex items-center justify-center shadow-xs hover:bg-primary active:scale-90 transition-transform cursor-pointer"
                      >
                        <Icon name="add" className="text-[18px]" />
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Floating Cart Summary Bar Mini (Matches 2._Katalog_Belanja_ATK.html) */}
      {totalAtkCount > 0 && (
        <div className="fixed bottom-4 left-4 right-4 lg:left-auto lg:right-8 lg:w-[400px] max-w-[390px] lg:max-w-none mx-auto z-40 bg-[#131b2e] text-white p-3.5 px-4 rounded-2xl shadow-2xl flex items-center justify-between border border-surface-container-highest/20 transition-all">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary-container text-white flex items-center justify-center shrink-0">
              <Icon name="shopping_cart" className="text-[20px]" />
            </div>
            <div className="flex flex-col justify-center">
              <span className="text-[11px] font-medium text-slate-300 tracking-tight tabular-nums">
                {totalAtkCount} Barang ATK di Keranjang
              </span>
              <div className="text-[18px] font-bold text-white leading-tight tracking-tight mt-0.5 tabular-nums">
                {formatRupiah(totalAtkPrice)}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('keranjang')}
            className="px-4 py-2.5 rounded-xl bg-primary-container hover:bg-primary active:scale-95 text-white text-xs font-bold shadow-md flex items-center gap-1.5 transition-all whitespace-nowrap cursor-pointer"
          >
            <span>Lihat Keranjang</span>
            <Icon name="arrow_forward" className="text-[16px]" />
          </button>
        </div>
      )}
    </div>
  );
};
