import React, { useState } from 'react';
import { COURIER_AVATAR } from '../data/mockData';
import type { ActiveOrder, HistoryOrder } from '../types';
import { formatRupiah } from '../utils/format';
import { Icon } from './Icon';

interface RiwayatScreenProps {
  activeOrders: ActiveOrder[];
  historyOrders: HistoryOrder[];
  onAdvanceOrderStage: (orderId: string) => void;
  onConfirmOrderDelivered: (orderId: string) => void;
  onReorderHistory: (order: HistoryOrder) => void;
}

export const RiwayatScreen: React.FC<RiwayatScreenProps> = ({
  activeOrders,
  historyOrders,
  onAdvanceOrderStage,
  onConfirmOrderDelivered,
  onReorderHistory,
}) => {
  const [activeTab, setActiveTab] = useState<'running' | 'history'>(
    activeOrders.length > 0 ? 'running' : 'history'
  );
  const [chatOpenOrder, setChatOpenOrder] = useState<ActiveOrder | null>(null);
  const [callOpenOrder, setCallOpenOrder] = useState<ActiveOrder | null>(null);
  const [chatMessages, setChatMessages] = useState<
    { sender: 'user' | 'courier'; text: string; time: string }[]
  >([
    {
      sender: 'courier',
      text: 'Halo Kak Dimas, pesanan ATK & print sudah saya bawa ya. Otw Gedung GK Lt. 3!',
      time: '14.22',
    },
  ]);
  const [chatInput, setChatInput] = useState('');

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    const text = chatInput.trim();
    setChatMessages((prev) => [
      ...prev,
      { sender: 'user', text, time: 'Sekarang' },
      {
        sender: 'courier',
        text: 'Siap kak, saya kabari lagi pas sudah di depan Ruang Studio 2B ya!',
        time: 'Sekarang',
      },
    ]);
    setChatInput('');
  };

  return (
    <div className="pb-24 lg:pb-10 space-y-4">
      {/* Page Title & Segmented Navigation Tabs */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h1 className="text-[20px] font-bold text-on-surface">Status &amp; Riwayat Pesanan</h1>
        </div>

        <div className="flex p-1 bg-surface-container rounded-xl gap-1 max-w-md">
          <button
            type="button"
            onClick={() => setActiveTab('running')}
            className={`flex-1 py-2 rounded-lg text-xs lg:text-sm font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'running'
                ? 'bg-surface-container-lowest text-on-surface shadow-xs'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <span>Sedang Berjalan</span>
            {activeOrders.length > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-primary-container text-white text-[10px] font-bold tabular-nums">
                {activeOrders.length}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('history')}
            className={`flex-1 py-2 rounded-lg text-xs lg:text-sm font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'history'
                ? 'bg-surface-container-lowest text-on-surface shadow-xs'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <span>Riwayat Selesai</span>
          </button>
        </div>
      </section>

      {/* TAB 1: SEDANG BERJALAN */}
      {activeTab === 'running' && (
        <section className="space-y-4">
          {activeOrders.length === 0 ? (
            <div className="bg-surface-container-lowest rounded-2xl p-8 border border-surface-container-highest text-center space-y-2">
              <Icon name="local_shipping" className="text-[36px] text-outline" />
              <h2 className="text-base font-bold text-on-surface">
                Tidak Ada Pesanan Berjalan
              </h2>
              <p className="text-xs text-on-surface-variant">
                Pesananmu yang sudah selesai bisa dilihat di tab Riwayat Selesai.
              </p>
            </div>
          ) : (
            activeOrders.map((order) => (
              <article
                key={order.id}
                className="bg-surface-container-lowest rounded-xl p-4 lg:p-5 border border-surface-container-highest shadow-xs relative overflow-hidden"
              >
                <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-primary-container via-secondary-container to-tertiary-container" />

                {/* Order Header */}
                <div className="flex justify-between items-start pt-1 pb-3 border-b border-surface-container-high gap-3">
                  <div>
                    <div className="flex items-center gap-1.5 mb-1">
                      <span className="text-[10px] text-on-surface-variant font-bold tracking-wider">
                        ORDER ID
                      </span>
                      <span className="text-base text-on-surface font-extrabold tracking-tight tabular-nums">
                        {order.id}
                      </span>
                    </div>
                    <p className="text-base font-semibold text-on-surface leading-snug">
                      {order.title}
                    </p>
                    <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                      {order.categories.includes('atk') && (
                        <span className="px-2 py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed-variant text-[11px] font-bold inline-flex items-center gap-1">
                          <Icon name="storefront" className="text-[13px]" />
                          <span>Belanja ATK</span>
                        </span>
                      )}
                      {order.categories.includes('atk') && order.categories.includes('cetak') && (
                        <span className="text-outline-variant font-bold">•</span>
                      )}
                      {order.categories.includes('cetak') && (
                        <span className="px-2 py-0.5 rounded-full bg-secondary-fixed text-secondary text-[11px] font-bold inline-flex items-center gap-1">
                          <Icon name="print" className="text-[13px]" />
                          <span>Print Dokumen</span>
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="bg-primary-fixed/60 border border-primary-fixed-dim rounded-xl px-2.5 py-1.5 text-right shrink-0">
                    <span className="text-[10px] text-primary uppercase font-bold tracking-wider block">
                      Estimasi Tiba
                    </span>
                    <span className="text-primary-container text-sm font-extrabold tabular-nums">
                      {order.etaClock}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-3">
                  {/* Left: Map & Courier */}
                  <div className="lg:col-span-6 space-y-3">
                    {/* Mini Map Visual Tracking */}
                    <div className="rounded-xl overflow-hidden border border-surface-container-highest relative bg-surface-container-low">
                      <div className="relative w-full h-44 bg-surface-container-high overflow-hidden">
                        <svg
                          className="absolute inset-0 w-full h-full opacity-70"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <defs>
                            <pattern
                              id={`grid-${order.id}`}
                              width="30"
                              height="30"
                              patternUnits="userSpaceOnUse"
                            >
                              <path
                                d="M 30 0 L 0 0 0 30"
                                fill="none"
                                stroke="#d2d9f4"
                                strokeWidth="0.8"
                              />
                            </pattern>
                          </defs>
                          <rect fill={`url(#grid-${order.id})`} width="100%" height="100%" />
                          <path
                            d="M -10 45 Q 90 55 150 78 T 340 95 T 480 115"
                            fill="none"
                            stroke="#ffffff"
                            strokeLinecap="round"
                            strokeWidth="8"
                          />
                          <path
                            d="M 135 -10 L 155 180"
                            fill="none"
                            stroke="#ffffff"
                            strokeWidth="6"
                          />
                          <path
                            d="M 48 48 Q 120 58 185 80 L 290 92"
                            fill="none"
                            stroke="#ff6b00"
                            strokeDasharray="6,4"
                            strokeLinecap="round"
                            strokeWidth="4"
                          />
                        </svg>

                        {/* Origin Marker */}
                        <div className="absolute left-5 top-6 flex flex-col items-center z-10">
                          <div className="w-7 h-7 rounded-full bg-secondary text-white flex items-center justify-center shadow-md">
                            <Icon name="print" className="text-[14px]" />
                          </div>
                          <span className="mt-1 px-1.5 py-0.5 bg-surface-container-lowest/95 rounded text-[9px] font-bold text-on-surface shadow-2xs whitespace-nowrap">
                            Pusat Percetakan
                          </span>
                        </div>

                        {/* Moving Courier Marker */}
                        <div
                          className="absolute top-[60px] -translate-x-1/2 -translate-y-1/2 z-20 flex flex-col items-center transition-all duration-500"
                          style={{
                            left: `${Math.min(78, 25 + order.currentStage * 12)}%`,
                          }}
                        >
                          <div className="relative">
                            <div className="absolute -inset-2 bg-primary-container/30 rounded-full pulse-glow" />
                            <div className="w-8 h-8 rounded-full bg-primary-container text-white flex items-center justify-center shadow-lg border-2 border-white">
                              <Icon name="two_wheeler" className="text-[16px]" />
                            </div>
                          </div>
                          <div className="mt-1 px-2 py-0.5 rounded bg-primary-container text-white text-[9px] shadow-sm font-bold flex items-center gap-1 whitespace-nowrap">
                            <span>{order.courierName}</span>
                            <span>•</span>
                            <span>Otw {order.locationLabel}</span>
                          </div>
                        </div>

                        {/* Destination Marker */}
                        <div className="absolute right-5 bottom-4 flex flex-col items-center z-10">
                          <div className="w-7 h-7 rounded-full bg-tertiary text-white flex items-center justify-center shadow-md">
                            <Icon name="pin_drop" filled className="text-[14px]" />
                          </div>
                          <span className="mt-1 px-1.5 py-0.5 bg-surface-container-lowest/95 rounded text-[9px] font-bold text-on-surface shadow-2xs whitespace-nowrap">
                            {order.locationLabel}
                          </span>
                        </div>

                        <div className="absolute top-2 right-2 bg-surface-container-lowest/90 backdrop-blur-md px-2 py-0.5 rounded-full text-[10px] font-semibold text-on-surface flex items-center gap-1 border border-surface-container-highest">
                          <Icon name="near_me" className="text-[12px] text-primary" />
                          <span>{order.courierDistance}</span>
                        </div>
                      </div>
                    </div>

                    {/* Courier Card */}
                    <div className="flex items-center justify-between p-3 rounded-xl bg-surface-container-low border border-surface-container">
                      <div className="flex items-center gap-3">
                        <div className="relative">
                          <img
                            src={COURIER_AVATAR}
                            alt={order.courierName}
                            referrerPolicy="no-referrer"
                            className="w-11 h-11 rounded-full object-cover border-2 border-primary-container shadow-2xs"
                          />
                          <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-tertiary-container flex items-center justify-center border-2 border-white">
                            <Icon name="verified" filled className="text-[10px] text-white" />
                          </div>
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <h3 className="text-sm font-bold text-on-surface">{order.courierName}</h3>
                            <span className="px-1.5 py-0.2 rounded bg-surface-container text-on-surface-variant text-[10px] font-semibold">
                              ⭐ {order.courierRating}
                            </span>
                          </div>
                          <p className="text-[11px] text-on-surface-variant">
                            Kurir Kampus Kilat •{' '}
                            <span className="font-bold text-on-surface">{order.courierPlate}</span>
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          aria-label="Kirim Pesan Chat Kurir"
                          onClick={() => setChatOpenOrder(order)}
                          className="w-9 h-9 rounded-full bg-surface-container-lowest border border-surface-container-highest text-secondary flex items-center justify-center hover:bg-secondary-fixed active:scale-95 transition-transform cursor-pointer"
                        >
                          <Icon name="chat" className="text-[18px]" />
                        </button>
                        <button
                          type="button"
                          aria-label="Telepon Kurir"
                          onClick={() => setCallOpenOrder(order)}
                          className="w-9 h-9 rounded-full bg-secondary-container text-white flex items-center justify-center shadow-2xs hover:bg-secondary active:scale-95 transition-transform cursor-pointer"
                        >
                          <Icon name="call" className="text-[18px]" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Right: 5-Stage Stepper & Actions */}
                  <div className="lg:col-span-6 pt-1">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-sm font-bold text-on-surface">
                        Progress Tahapan Pesanan
                      </h3>
                      <span className="text-[11px] font-semibold text-primary-container bg-primary-fixed/50 px-2.5 py-0.5 rounded-full tabular-nums">
                        Tahap {order.currentStage} dari 5
                      </span>
                    </div>

                    <div className="relative pl-1 space-y-3">
                      {order.steps.map((step, idx) => {
                        const isDone = step.id < order.currentStage;
                        const isActive = step.id === order.currentStage;
                        const isLast = idx === order.steps.length - 1;
                        return (
                          <div key={step.id} className="flex items-start gap-3 relative">
                            <div className="flex flex-col items-center">
                              {isDone ? (
                                <div className="w-6 h-6 rounded-full bg-tertiary text-white flex items-center justify-center z-10 shadow-2xs">
                                  <Icon name="check" className="text-[14px]" />
                                </div>
                              ) : isActive ? (
                                <div className="w-6 h-6 rounded-full bg-primary-container text-white flex items-center justify-center z-10 shadow-md ring-4 ring-primary-fixed">
                                  <Icon name="two_wheeler" className="text-[14px]" />
                                </div>
                              ) : (
                                <div className="w-6 h-6 rounded-full bg-surface-container text-on-surface-variant flex items-center justify-center z-10 border border-surface-container-highest">
                                  <span className="w-2 h-2 rounded-full bg-surface-dim" />
                                </div>
                              )}
                              {!isLast && (
                                <div
                                  className={`w-0.5 h-8 mt-1 ${
                                    isDone
                                      ? 'bg-tertiary'
                                      : isActive
                                        ? 'bg-primary-container'
                                        : 'bg-surface-container-highest'
                                  }`}
                                />
                              )}
                            </div>

                            <div
                              className={`flex-1 pt-0.5 ${
                                isActive
                                  ? 'bg-primary-fixed/20 p-2.5 rounded-lg border border-primary-fixed-dim'
                                  : ''
                              }`}
                            >
                              <div className="flex justify-between items-baseline gap-2">
                                <div className="flex items-center gap-1.5">
                                  <p
                                    className={`text-xs ${
                                      isActive
                                        ? 'text-primary-container font-extrabold'
                                        : isDone
                                          ? 'text-on-surface font-bold'
                                          : 'text-on-surface-variant font-medium'
                                    }`}
                                  >
                                    {step.title}
                                  </p>
                                  {isActive && (
                                    <span className="px-1.5 py-0.2 bg-primary-container text-white text-[9px] font-bold rounded">
                                      AKTIF
                                    </span>
                                  )}
                                </div>
                                <span className="text-[11px] text-on-surface-variant shrink-0">
                                  {step.time}
                                </span>
                              </div>
                              <p className="text-[11px] text-on-surface-variant mt-0.5">
                                {step.description}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="mt-4 pt-3 border-t border-surface-container flex flex-wrap gap-2 justify-end">
                      {order.currentStage < 4 && (
                        <button
                          type="button"
                          onClick={() => onAdvanceOrderStage(order.id)}
                          className="px-3.5 py-2 rounded-xl bg-surface-container-low border border-surface-container-highest text-xs font-bold text-secondary hover:bg-surface-container cursor-pointer"
                        >
                          Perbarui Status Kurir
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onConfirmOrderDelivered(order.id)}
                        className="px-4 py-2 rounded-xl bg-tertiary text-white text-xs font-bold hover:opacity-90 active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer"
                      >
                        <Icon name="task_alt" className="text-[16px]" />
                        <span>Konfirmasi Pesanan Diterima</span>
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))
          )}
        </section>
      )}

      {/* TAB 2: RIWAYAT SELESAI */}
      {activeTab === 'history' && (
        <section className="space-y-3">
          <div className="flex items-center justify-between pb-1">
            <h2 className="text-[17px] font-bold text-on-surface">Pesanan Sebelumnya</h2>
            <span className="text-xs font-semibold text-on-surface-variant tabular-nums">
              {historyOrders.length} Pesanan
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
            {historyOrders.map((order) => (
              <article
                key={order.id}
                className="bg-surface-container-lowest rounded-xl p-4 border border-surface-container-highest shadow-xs flex flex-col justify-between"
              >
                <div>
                  <div className="flex justify-between items-start pb-2.5 border-b border-surface-container-high gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-lg bg-surface-container flex items-center justify-center text-on-surface shrink-0">
                        <Icon name={order.iconName} className="text-[18px]" />
                      </div>
                      <div>
                        <p className="text-[11px] text-on-surface-variant font-medium">
                          {order.dateLabel}
                        </p>
                        <h3 className="text-sm font-bold text-on-surface">{order.title}</h3>
                      </div>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-tertiary-fixed/60 text-tertiary text-[10px] font-bold flex items-center gap-1 shrink-0">
                      <Icon name="task_alt" className="text-[13px]" />
                      <span>Selesai</span>
                    </span>
                  </div>

                  <div className="py-2.5 text-xs text-on-surface-variant space-y-1">
                    {order.items.map((it, idx) => (
                      <p key={idx} className="flex items-center justify-between gap-2">
                        <span>• {it.label}</span>
                        <span className="text-on-surface font-medium tabular-nums">
                          {formatRupiah(it.price)}
                        </span>
                      </p>
                    ))}
                  </div>
                </div>

                <div className="pt-2.5 border-t border-surface-container-high flex items-center justify-between">
                  <div>
                    <span className="text-[11px] text-on-surface-variant block">
                      Total Pembayaran
                    </span>
                    <span className="text-sm font-bold text-on-surface tabular-nums">
                      {formatRupiah(order.totalAmount)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onReorderHistory(order)}
                    className="px-3.5 py-2 rounded-lg bg-primary-container hover:bg-primary text-white text-xs font-bold active:scale-95 transition-transform shadow-2xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <Icon name="replay" className="text-[15px]" />
                    <span>Pesan Lagi</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Courier Chat Modal */}
      {chatOpenOrder && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-xs p-0 sm:p-4"
          onClick={() => setChatOpenOrder(null)}
        >
          <div
            className="w-full max-w-md bg-surface-container-lowest rounded-t-3xl sm:rounded-2xl border border-surface-container-highest shadow-2xl overflow-hidden flex flex-col max-h-[80vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 border-b border-surface-container-highest flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <img
                  src={COURIER_AVATAR}
                  alt={chatOpenOrder.courierName}
                  referrerPolicy="no-referrer"
                  className="w-9 h-9 rounded-full object-cover"
                />
                <div>
                  <p className="text-sm font-bold text-on-surface">{chatOpenOrder.courierName}</p>
                  <p className="text-[11px] text-tertiary font-semibold">
                    Kurir Kampus • {chatOpenOrder.courierPlate}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setChatOpenOrder(null)}
                className="w-8 h-8 rounded-full bg-surface-container-low flex items-center justify-center cursor-pointer"
              >
                <Icon name="close" className="text-[18px]" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-2.5 bg-surface-container-low/40">
              {chatMessages.map((msg, i) => (
                <div
                  key={i}
                  className={`flex flex-col ${
                    msg.sender === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[82%] px-3 py-2 rounded-2xl text-xs leading-relaxed ${
                      msg.sender === 'user'
                        ? 'bg-primary-container text-white rounded-br-xs'
                        : 'bg-white border border-surface-container-highest text-on-surface rounded-bl-xs'
                    }`}
                  >
                    {msg.text}
                  </div>
                  <span className="text-[10px] text-outline mt-0.5 px-1">{msg.time}</span>
                </div>
              ))}
            </div>

            <form
              onSubmit={handleSendChat}
              className="p-3 border-t border-surface-container-highest flex items-center gap-2 bg-white"
            >
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Tulis pesan untuk kurir..."
                className="flex-1 h-10 px-3 rounded-xl bg-surface-container-low border border-surface-container-highest text-xs focus:outline-none focus:border-secondary"
              />
              <button
                type="submit"
                className="w-10 h-10 rounded-xl bg-secondary text-white flex items-center justify-center cursor-pointer"
              >
                <Icon name="send" className="text-[18px]" />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Courier Call Modal */}
      {callOpenOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
          onClick={() => setCallOpenOrder(null)}
        >
          <div
            className="w-full max-w-sm bg-surface-container-lowest rounded-2xl p-5 border border-surface-container-highest shadow-2xl text-center space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={COURIER_AVATAR}
              alt={callOpenOrder.courierName}
              referrerPolicy="no-referrer"
              className="w-16 h-16 rounded-full object-cover mx-auto border-2 border-primary-container"
            />
            <div>
              <h3 className="text-base font-bold text-on-surface">
                Hubungi {callOpenOrder.courierName}
              </h3>
              <p className="text-xs text-on-surface-variant mt-0.5">
                Kurir Kampus Kilat ({callOpenOrder.courierPlate})
              </p>
            </div>
            <div className="p-3 rounded-xl bg-surface-container-low text-sm font-bold text-secondary">
              +62 813-9000-4821
            </div>
            <button
              type="button"
              onClick={() => setCallOpenOrder(null)}
              className="w-full py-2.5 rounded-xl bg-primary-container text-white text-xs font-bold cursor-pointer"
            >
              Tutup
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
