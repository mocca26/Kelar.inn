import React, { useMemo, useState } from 'react';
import type {
  AtkCartItem,
  CampusAddress,
  PrintCartItem,
  ScreenId,
} from '../types';
import { formatRupiah } from '../utils/format';
import { Icon } from './Icon';

interface KeranjangScreenProps {
  atkCart: AtkCartItem[];
  printCart: PrintCartItem[];
  addresses: CampusAddress[];
  selectedAddressId: string;
  deliverySlots: { id: string; label: string; subtitle: string }[];
  selectedSlotId: string;
  promoClaimed: boolean;
  onToggleAtkItem: (id: string) => void;
  onToggleAllAtk: (checked: boolean) => void;
  onUpdateAtkCartQty: (id: string, delta: number) => void;
  onTogglePrintItem: (id: string) => void;
  onToggleAllPrint: (checked: boolean) => void;
  onUpdatePrintCartQty: (id: string, delta: number) => void;
  onSelectAddress: (id: string) => void;
  onSelectSlot: (id: string) => void;
  onNavigate: (screen: ScreenId) => void;
  onCompleteCheckout: (paymentMethod: string, totalPaid: number) => void;
}

export const KeranjangScreen: React.FC<KeranjangScreenProps> = ({
  atkCart,
  printCart,
  addresses,
  selectedAddressId,
  deliverySlots,
  selectedSlotId,
  promoClaimed,
  onToggleAtkItem,
  onToggleAllAtk,
  onUpdateAtkCartQty,
  onTogglePrintItem,
  onToggleAllPrint,
  onUpdatePrintCartQty,
  onSelectAddress,
  onSelectSlot,
  onNavigate,
  onCompleteCheckout,
}) => {
  const [paymentMethod, setPaymentMethod] = useState<'QRIS' | 'GoPay' | 'BCA'>('QRIS');
  const [locationModalOpen, setLocationModalOpen] = useState(false);
  const [slotModalOpen, setSlotModalOpen] = useState(false);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);

  const selectedAddress =
    addresses.find((a) => a.id === selectedAddressId) || addresses[0];
  const selectedSlot =
    deliverySlots.find((s) => s.id === selectedSlotId) || deliverySlots[0];

  const allAtkSelected = atkCart.length > 0 && atkCart.every((i) => i.selected);
  const allPrintSelected = printCart.length > 0 && printCart.every((i) => i.selected);

  const selectedAtkItems = atkCart.filter((i) => i.selected);
  const selectedPrintItems = printCart.filter((i) => i.selected);

  const atkSubtotal = useMemo(
    () => selectedAtkItems.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0),
    [selectedAtkItems]
  );

  const printSubtotal = useMemo(
    () => selectedPrintItems.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0),
    [selectedPrintItems]
  );

  const hasSelectedItems = selectedAtkItems.length > 0 || selectedPrintItems.length > 0;
  const deliveryFee = !hasSelectedItems || promoClaimed ? 0 : 3000;
  const promoDiscount =
    promoClaimed && hasSelectedItems
      ? Math.min(15000, Math.round((atkSubtotal + printSubtotal) * 0.3))
      : 0;

  const grandTotal = Math.max(0, atkSubtotal + printSubtotal + deliveryFee - promoDiscount);

  const isEmpty = atkCart.length === 0 && printCart.length === 0;

  if (isEmpty) {
    return (
      <div className="bg-surface-container-lowest rounded-2xl border border-surface-container-highest p-8 text-center space-y-4 my-4 shadow-xs">
        <div className="w-16 h-16 rounded-2xl bg-primary-fixed/60 text-primary-container flex items-center justify-center mx-auto">
          <Icon name="shopping_cart" className="text-[32px]" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-on-surface">Keranjang Kamu Masih Kosong</h2>
          <p className="text-xs text-on-surface-variant mt-1 max-w-xs mx-auto">
            Yuk mulai belanja ATK atau unggah file tugas untuk dicetak kilat dalam 1 kurir same-day!
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-2.5 pt-2">
          <button
            type="button"
            onClick={() => onNavigate('katalog')}
            className="px-4 py-2.5 rounded-xl bg-surface-container-low border border-surface-container-highest text-xs font-bold text-on-surface hover:bg-surface-container cursor-pointer"
          >
            Belanja ATK
          </button>
          <button
            type="button"
            onClick={() => onNavigate('print')}
            className="px-4 py-2.5 rounded-xl bg-primary-container text-white text-xs font-bold hover:bg-primary cursor-pointer"
          >
            Print Dokumen
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="pb-40 lg:pb-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 space-y-4">
          {/* Value Proposition Banner */}
          <section className="rounded-xl p-3.5 bg-gradient-to-r from-orange-50 via-amber-50 to-emerald-50 border border-primary-fixed flex items-start gap-3 shadow-xs">
            <div className="w-8 h-8 rounded-full bg-primary-container text-white flex items-center justify-center shrink-0 mt-0.5 shadow-xs">
              <Icon name="electric_bolt" className="text-[18px]" />
            </div>
            <div className="flex-1">
              <p className="text-xs lg:text-sm font-semibold text-on-surface leading-snug">
                🎉 <strong className="text-primary font-bold">Hemat!</strong> Pesanan belanja &amp;
                cetak digabung dalam 1 kurir same-day
              </p>
              <p className="text-[11px] lg:text-xs text-on-surface-variant mt-0.5">
                1 transaksi checkout, tanpa bayar ongkir dobel antar vendor.
              </p>
            </div>
          </section>

          {/* Kategori 1: Belanja ATK */}
          {atkCart.length > 0 && (
            <section className="bg-surface-container-lowest rounded-xl p-4 border border-surface-container-highest ambient-card space-y-3.5">
              <div className="flex items-center justify-between pb-2 border-b border-surface-container-low">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={allAtkSelected}
                    onChange={(e) => onToggleAllAtk(e.target.checked)}
                    className="w-5 h-5 rounded accent-primary-container cursor-pointer"
                  />
                  <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-orange-100 text-primary-container">
                    <Icon name="architecture" filled className="text-[15px]" />
                    <span className="text-[10px] tracking-wide uppercase font-bold">
                      Belanja ATK
                    </span>
                  </div>
                </label>
                <span className="text-xs text-primary font-bold tabular-nums">
                  {formatRupiah(atkSubtotal)}
                </span>
              </div>

              <div className="divide-y divide-surface-container-low">
                {atkCart.map((item) => (
                  <div key={item.id} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
                    <input
                      type="checkbox"
                      checked={item.selected}
                      onChange={() => onToggleAtkItem(item.id)}
                      className="w-4 h-4 rounded accent-primary-container cursor-pointer shrink-0"
                    />
                    <div className="w-14 h-14 rounded-lg bg-surface-container-low border border-surface-container flex items-center justify-center shrink-0 overflow-hidden">
                      {item.imageSrc ? (
                        <img
                          src={item.imageSrc}
                          alt={item.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Icon name={item.iconName} className="text-outline text-[24px]" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h2 className="text-sm font-semibold text-on-surface truncate">
                        {item.name}
                      </h2>
                      <p className="text-xs text-on-surface-variant truncate">{item.subtitle}</p>
                      <div className="flex items-center justify-between mt-1.5 gap-2">
                        <div>
                          <span className="text-sm font-bold text-primary tabular-nums">
                            {formatRupiah(item.unitPrice * item.quantity)}
                          </span>
                          {item.quantity > 1 && (
                            <span className="text-[10px] text-on-surface-variant block tabular-nums">
                              (@{formatRupiah(item.unitPrice)})
                            </span>
                          )}
                        </div>
                        <div className="flex items-center border border-surface-container-highest rounded-lg bg-surface-container-low px-1 py-0.5">
                          <button
                            type="button"
                            aria-label={`Kurangi ${item.name}`}
                            onClick={() => onUpdateAtkCartQty(item.id, -1)}
                            className="w-7 h-7 flex items-center justify-center text-outline hover:text-on-surface active:scale-90 transition-transform cursor-pointer"
                          >
                            <Icon
                              name={item.quantity === 1 ? 'delete_outline' : 'remove'}
                              className="text-[15px]"
                            />
                          </button>
                          <span className="w-6 text-center text-xs font-bold text-on-surface tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label={`Tambah ${item.name}`}
                            onClick={() => onUpdateAtkCartQty(item.id, 1)}
                            className="w-7 h-7 flex items-center justify-center text-outline hover:text-on-surface active:scale-90 transition-transform cursor-pointer"
                          >
                            <Icon name="add" className="text-[15px]" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Kategori 2: Pesanan Cetak Dokumen */}
          {printCart.length > 0 && (
            <section className="bg-surface-container-lowest rounded-xl p-4 border border-surface-container-highest ambient-card space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-surface-container-low">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={allPrintSelected}
                    onChange={(e) => onToggleAllPrint(e.target.checked)}
                    className="w-5 h-5 rounded accent-secondary-container cursor-pointer"
                  />
                  <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-100 text-secondary">
                    <Icon name="print" filled className="text-[15px]" />
                    <span className="text-[10px] tracking-wide uppercase font-bold">
                      Print Dokumen &amp; Cetak
                    </span>
                  </div>
                </label>
                <span className="text-xs text-secondary font-bold tabular-nums">
                  {formatRupiah(printSubtotal)}
                </span>
              </div>

              <div className="divide-y divide-surface-container-low">
                {printCart.map((job) => (
                  <div key={job.id} className="flex items-start gap-3 py-2.5 first:pt-0 last:pb-0">
                    <input
                      type="checkbox"
                      checked={job.selected}
                      onChange={() => onTogglePrintItem(job.id)}
                      className="w-4 h-4 rounded accent-secondary cursor-pointer mt-1 shrink-0"
                    />
                    <div className="w-14 h-14 rounded-lg bg-secondary-fixed/50 border border-secondary-fixed flex items-center justify-center shrink-0 text-secondary">
                      <Icon
                        name={
                          job.serviceType === 'laminating'
                            ? 'layers'
                            : job.serviceType === 'banner'
                              ? 'ad_units'
                              : 'picture_as_pdf'
                        }
                        className="text-[26px]"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <h2 className="text-sm font-semibold text-on-surface truncate">
                          {job.title}
                        </h2>
                        <button
                          type="button"
                          title="Ubah spesifikasi"
                          onClick={() => onNavigate(job.serviceType)}
                          className="text-outline hover:text-secondary p-1 cursor-pointer shrink-0"
                        >
                          <Icon name="tune" className="text-[18px]" />
                        </button>
                      </div>

                      <div className="mt-1 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-on-surface-variant font-medium">
                          {job.badges.map((b, idx) => (
                            <React.Fragment key={`${job.id}-b-${idx}`}>
                              {idx > 0 && <span aria-hidden="true">·</span>}
                              <span>{b}</span>
                            </React.Fragment>
                          ))}
                        </div>
                        <div className="flex items-center justify-between pt-1">
                          <div className="flex items-center gap-2 text-xs">
                            <span className="text-secondary font-bold tabular-nums">
                              {formatRupiah(job.unitPrice * job.quantity)}
                            </span>
                            <span className="text-outline">· {job.summaryMeta}</span>
                          </div>
                          <button
                            type="button"
                            aria-label={`Hapus ${job.title}`}
                            onClick={() => onUpdatePrintCartQty(job.id, -job.quantity)}
                            className="text-xs text-error hover:underline font-semibold cursor-pointer"
                          >
                            Hapus
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Right Column on Desktop: Lokasi, Rincian & Pembayaran */}
        <div className="lg:col-span-5 space-y-4">
          {/* Pengantaran & Lokasi */}
          <section className="bg-surface-container-lowest rounded-xl p-4 border border-surface-container-highest ambient-card space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-primary-fixed flex items-center justify-center text-primary">
                  <Icon name="near_me" className="text-[18px]" />
                </div>
                <span className="text-sm font-bold text-on-surface">Lokasi &amp; Waktu Antar</span>
              </div>
              <button
                type="button"
                onClick={() => setLocationModalOpen(true)}
                className="text-xs text-secondary font-bold hover:underline cursor-pointer"
              >
                Ubah Lokasi
              </button>
            </div>

            <div className="p-3 rounded-lg bg-surface-container-low border border-surface-container-highest space-y-1">
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm text-on-surface font-bold">{selectedAddress.title}</p>
                {selectedAddress.isPrimary && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-surface-container text-outline font-semibold shrink-0">
                    Pilihan Utama
                  </span>
                )}
              </div>
              <p className="text-xs text-on-surface-variant">{selectedAddress.detail}</p>
            </div>

            <div className="rounded-lg p-2.5 bg-blue-50/70 border border-secondary-fixed flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <Icon name="moped" className="text-secondary text-[22px] shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs text-on-surface font-semibold truncate">
                    {selectedSlot.label}
                  </p>
                  <p className="text-[10px] text-secondary font-semibold truncate">
                    {selectedSlot.subtitle}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSlotModalOpen(true)}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-surface-container-lowest border border-primary text-primary text-[11px] font-bold hover:bg-orange-50 active:scale-95 transition-all shrink-0 cursor-pointer"
              >
                <span>Pilih Waktu</span>
                <Icon name="chevron_right" className="text-[16px]" />
              </button>
            </div>
          </section>

          {/* Rincian Pesanan */}
          <section className="bg-surface-container-lowest rounded-xl p-4 border border-surface-container-highest ambient-card space-y-3">
            <h3 className="text-base font-bold text-on-surface flex items-center gap-2">
              <Icon name="receipt_long" className="text-primary text-[20px]" />
              <span>Rincian Pesanan</span>
            </h3>
            <div className="space-y-2 pt-2 border-t border-surface-container-low text-xs">
              <div className="flex justify-between text-on-surface">
                <span>Subtotal Belanja ({selectedAtkItems.length} Item ATK)</span>
                <span className="font-semibold tabular-nums">{formatRupiah(atkSubtotal)}</span>
              </div>
              <div className="flex justify-between text-on-surface">
                <span>Subtotal Jasa Cetak ({selectedPrintItems.length} Pesanan)</span>
                <span className="font-semibold tabular-nums">{formatRupiah(printSubtotal)}</span>
              </div>
              <div className="flex justify-between text-on-surface">
                <span>Biaya Pengantaran Same-Day</span>
                <span className="font-semibold tabular-nums">
                  {deliveryFee === 0 && hasSelectedItems ? (
                    <span className="text-tertiary font-bold">Gratis (Promo)</span>
                  ) : (
                    formatRupiah(deliveryFee)
                  )}
                </span>
              </div>
              {promoDiscount > 0 && (
                <div className="flex justify-between text-tertiary font-semibold">
                  <span>Diskon Promo Mahasiswa (30%)</span>
                  <span className="tabular-nums">-{formatRupiah(promoDiscount)}</span>
                </div>
              )}
              <div className="pt-2.5 border-t border-dashed border-surface-container-highest flex justify-between items-center text-sm text-on-surface">
                <span className="font-bold">Total Pembayaran</span>
                <span className="text-lg text-primary font-extrabold tabular-nums">
                  {formatRupiah(grandTotal)}
                </span>
              </div>
            </div>
          </section>

          {/* Metode Pembayaran */}
          <section className="bg-surface-container-lowest rounded-xl p-4 border border-surface-container-highest ambient-card space-y-3">
            <h3 className="text-base font-bold text-on-surface flex items-center gap-2">
              <Icon name="payments" className="text-primary text-[20px]" />
              <span>Metode Pembayaran</span>
            </h3>

            <div className="space-y-2 pt-1 border-t border-surface-container-low">
              {(
                [
                  {
                    id: 'QRIS',
                    desc: 'Instant Payment via Semua E-Wallet & M-Banking',
                    icon: 'qr_code_2',
                  },
                  {
                    id: 'GoPay',
                    desc: 'E-wallet praktis & bayar 1 klik',
                    icon: 'account_balance_wallet',
                  },
                  {
                    id: 'BCA',
                    desc: 'Virtual Account / Transfer Bank BCA',
                    icon: 'account_balance',
                  },
                ] as const
              ).map((method) => {
                const isSelected = paymentMethod === method.id;
                return (
                  <label
                    key={method.id}
                    className={`flex items-center justify-between p-3 rounded-lg cursor-pointer transition-all ${
                      isSelected
                        ? 'border-2 border-primary bg-primary-fixed/20'
                        : 'border border-surface-container-highest bg-surface-container-lowest hover:bg-surface-container-low'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="payment_method"
                        checked={isSelected}
                        onChange={() => setPaymentMethod(method.id)}
                        className="accent-primary w-4 h-4 cursor-pointer"
                      />
                      <div>
                        <span className="text-xs text-on-surface font-bold block">
                          {method.id}
                        </span>
                        <span className="text-[11px] text-on-surface-variant block">
                          {method.desc}
                        </span>
                      </div>
                    </div>
                    <Icon
                      name={method.icon}
                      className={`text-[20px] ${isSelected ? 'text-primary' : 'text-outline'}`}
                    />
                  </label>
                );
              })}
            </div>

            {/* Desktop Checkout CTA */}
            <button
              type="button"
              disabled={!hasSelectedItems}
              onClick={() => setPaymentModalOpen(true)}
              className="hidden lg:flex w-full py-3.5 px-4 rounded-xl bg-primary-container hover:bg-primary text-white text-sm font-bold items-center justify-center gap-2 brand-glow active:scale-[0.98] transition-all disabled:opacity-50 cursor-pointer"
            >
              <span>Bayar Sekarang ({formatRupiah(grandTotal)})</span>
              <Icon name="arrow_forward" className="text-[18px]" />
            </button>
          </section>
        </div>
      </div>

      {/* Mobile Sticky Bottom Checkout Bar */}
      <div className="lg:hidden fixed bottom-[62px] left-0 right-0 z-40 max-w-lg mx-auto px-4 py-2.5 bg-surface-container-lowest border-t border-surface-container-highest elevated-bar">
        <div className="flex items-center justify-between gap-3">
          <div>
            <span className="text-[10px] font-bold text-outline block">Total Pembayaran</span>
            <span className="text-[19px] text-primary font-extrabold leading-none tabular-nums">
              {formatRupiah(grandTotal)}
            </span>
          </div>
          <button
            type="button"
            disabled={!hasSelectedItems}
            onClick={() => setPaymentModalOpen(true)}
            className="flex-1 py-3 px-4 rounded-xl bg-primary-container text-white text-sm font-bold flex items-center justify-center gap-2 brand-glow active:scale-[0.98] transition-all disabled:opacity-50 cursor-pointer"
          >
            <span>Bayar Sekarang</span>
            <Icon name="arrow_forward" className="text-[18px]" />
          </button>
        </div>
      </div>

      {/* Location Picker Modal */}
      {locationModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-xs p-0 sm:p-4"
          onClick={() => setLocationModalOpen(false)}
        >
          <div
            className="w-full max-w-md bg-surface-container-lowest rounded-t-3xl sm:rounded-2xl p-5 border border-surface-container-highest shadow-2xl space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-on-surface">Pilih Lokasi Antar Kampus</h3>
              <button
                type="button"
                onClick={() => setLocationModalOpen(false)}
                className="w-8 h-8 rounded-full bg-surface-container-low flex items-center justify-center cursor-pointer"
              >
                <Icon name="close" className="text-[18px]" />
              </button>
            </div>
            <div className="space-y-2">
              {addresses.map((addr) => (
                <button
                  key={addr.id}
                  type="button"
                  onClick={() => {
                    onSelectAddress(addr.id);
                    setLocationModalOpen(false);
                  }}
                  className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer ${
                    addr.id === selectedAddressId
                      ? 'border-2 border-primary-container bg-primary-fixed/15'
                      : 'border-surface-container-highest bg-surface-container-low/50 hover:bg-surface-container'
                  }`}
                >
                  <p className="text-sm font-bold text-on-surface">{addr.title}</p>
                  <p className="text-xs text-on-surface-variant mt-0.5">{addr.detail}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Time Slot Modal */}
      {slotModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-xs p-0 sm:p-4"
          onClick={() => setSlotModalOpen(false)}
        >
          <div
            className="w-full max-w-md bg-surface-container-lowest rounded-t-3xl sm:rounded-2xl p-5 border border-surface-container-highest shadow-2xl space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-on-surface">Pilih Waktu Pengantaran</h3>
              <button
                type="button"
                onClick={() => setSlotModalOpen(false)}
                className="w-8 h-8 rounded-full bg-surface-container-low flex items-center justify-center cursor-pointer"
              >
                <Icon name="close" className="text-[18px]" />
              </button>
            </div>
            <div className="space-y-2">
              {deliverySlots.map((slot) => (
                <button
                  key={slot.id}
                  type="button"
                  onClick={() => {
                    onSelectSlot(slot.id);
                    setSlotModalOpen(false);
                  }}
                  className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer ${
                    slot.id === selectedSlotId
                      ? 'border-2 border-secondary bg-secondary-fixed/20'
                      : 'border-surface-container-highest bg-surface-container-low/50 hover:bg-surface-container'
                  }`}
                >
                  <p className="text-sm font-bold text-on-surface">{slot.label}</p>
                  <p className="text-xs text-secondary font-medium mt-0.5">{slot.subtitle}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Payment Confirmation Modal */}
      {paymentModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4"
          onClick={() => setPaymentModalOpen(false)}
        >
          <div
            className="w-full max-w-md bg-surface-container-lowest rounded-t-3xl sm:rounded-2xl p-5 border border-surface-container-highest shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-on-surface">
                Konfirmasi Pembayaran ({paymentMethod})
              </h3>
              <button
                type="button"
                onClick={() => setPaymentModalOpen(false)}
                className="w-8 h-8 rounded-full bg-surface-container-low flex items-center justify-center cursor-pointer"
              >
                <Icon name="close" className="text-[18px]" />
              </button>
            </div>

            <div className="p-4 rounded-xl bg-surface-container-low border border-surface-container-highest text-center space-y-2">
              {paymentMethod === 'QRIS' ? (
                <div className="w-32 h-32 mx-auto bg-white p-2.5 rounded-xl border border-surface-container-highest flex items-center justify-center">
                  <Icon name="qr_code_2" className="text-[96px] text-on-surface" />
                </div>
              ) : (
                <div className="w-14 h-14 mx-auto rounded-2xl bg-primary-fixed text-primary-container flex items-center justify-center">
                  <Icon
                    name={paymentMethod === 'GoPay' ? 'account_balance_wallet' : 'account_balance'}
                    className="text-[30px]"
                  />
                </div>
              )}
              <p className="text-xs text-on-surface-variant">Total Tagihan</p>
              <p className="text-2xl font-extrabold text-primary-container tabular-nums">
                {formatRupiah(grandTotal)}
              </p>
              <p className="text-[11px] text-outline">
                {paymentMethod === 'BCA'
                  ? 'Virtual Account BCA: 8801 0812 3456 7890'
                  : `Terhubung instan ke aplikasi ${paymentMethod}`}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setPaymentModalOpen(false);
                onCompleteCheckout(paymentMethod, grandTotal);
              }}
              className="w-full py-3.5 rounded-xl bg-primary-container hover:bg-primary text-white text-sm font-bold flex items-center justify-center gap-2 shadow-md cursor-pointer"
            >
              <Icon name="check_circle" className="text-[20px]" />
              <span>Konfirmasi &amp; Proses Pesanan</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
