import React, { useCallback, useMemo, useState } from 'react';
import { BannerScreen } from './components/BannerScreen';
import { BottomNav } from './components/BottomNav';
import { HomeScreen } from './components/HomeScreen';
import { Icon } from './components/Icon';
import { KatalogScreen } from './components/KatalogScreen';
import { KeranjangScreen } from './components/KeranjangScreen';
import { LaminatingScreen } from './components/LaminatingScreen';
import { NotificationModal } from './components/NotificationModal';
import { PrintServiceScreen } from './components/PrintServiceScreen';
import { ProfilScreen } from './components/ProfilScreen';
import { RiwayatScreen } from './components/RiwayatScreen';
import { TopNav } from './components/TopNav';
import {
  ATK_PRODUCTS,
  DELIVERY_SLOTS,
  INITIAL_ACTIVE_ORDERS,
  INITIAL_ADDRESSES,
  INITIAL_ATK_CART,
  INITIAL_HISTORY_ORDERS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PRINT_CART,
  INITIAL_PROFILE,
} from './data/mockData';
import type {
  ActiveOrder,
  AtkCartItem,
  AtkProduct,
  CampusAddress,
  HistoryOrder,
  NotificationItem,
  PrintCartItem,
  ScreenId,
  UserProfile,
} from './types';

export default function App() {
  const [screenHistory, setScreenHistory] = useState<ScreenId[]>(['home']);
  const currentScreen = screenHistory[screenHistory.length - 1];

  const [katalogInitialSearch, setKatalogInitialSearch] = useState('');
  const [atkCart, setAtkCart] = useState<AtkCartItem[]>(INITIAL_ATK_CART);
  const [printCart, setPrintCart] = useState<PrintCartItem[]>(INITIAL_PRINT_CART);
  const [promoClaimed, setPromoClaimed] = useState(false);

  const [addresses, setAddresses] = useState<CampusAddress[]>(INITIAL_ADDRESSES);
  const [selectedAddressId, setSelectedAddressId] = useState(INITIAL_ADDRESSES[0].id);
  const [selectedSlotId, setSelectedSlotId] = useState(DELIVERY_SLOTS[0].id);

  const [activeOrders, setActiveOrders] = useState<ActiveOrder[]>(INITIAL_ACTIVE_ORDERS);
  const [historyOrders, setHistoryOrders] = useState<HistoryOrder[]>(INITIAL_HISTORY_ORDERS);

  const [profile, setProfile] = useState<UserProfile>(INITIAL_PROFILE);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileSheet, setProfileSheet] = useState<
    'privacy' | 'help' | 'contact' | 'about' | 'settings' | null
  >(null);

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2600);
  }, []);

  const navigate = useCallback((next: ScreenId) => {
    setScreenHistory((prev) => {
      if (prev[prev.length - 1] === next) return prev;
      return [...prev, next];
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const goBack = useCallback(() => {
    setScreenHistory((prev) => {
      if (prev.length <= 1) return ['home'];
      return prev.slice(0, -1);
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const totalCartCount = useMemo(() => {
    const atkQty = atkCart.reduce((sum, item) => sum + item.quantity, 0);
    const printQty = printCart.reduce((sum, item) => sum + item.quantity, 0);
    return atkQty + printQty;
  }, [atkCart, printCart]);

  const unreadNotifications = useMemo(
    () => notifications.filter((n) => n.unread).length,
    [notifications]
  );

  const popularProducts = useMemo(
    () => ATK_PRODUCTS.filter((p) => p.isPopular).slice(0, 4),
    []
  );

  const handleAddAtkToCart = (product: AtkProduct) => {
    setAtkCart((prev) => {
      const existing = prev.find((item) => item.productId === product.id);
      if (existing) {
        return prev.map((item) =>
          item.productId === product.id
            ? { ...item, quantity: item.quantity + 1, selected: true }
            : item
        );
      }
      return [
        ...prev,
        {
          id: `atk-cart-${product.id}-${Date.now()}`,
          productId: product.id,
          name: product.name,
          subtitle: product.spec,
          unitPrice: product.price,
          quantity: 1,
          selected: true,
          iconName: product.iconName,
          imageSrc: product.imageSrc,
          visualType: product.visualType,
        },
      ];
    });
    showToast(`${product.name} ditambahkan ke keranjang!`);
  };

  const handleUpdateAtkQtyByProduct = (productId: string, delta: number) => {
    setAtkCart((prev) =>
      prev
        .map((item) =>
          item.productId === productId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleUpdateAtkCartQty = (id: string, delta: number) => {
    setAtkCart((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleAddPrintToCart = (job: Omit<PrintCartItem, 'id' | 'selected'>) => {
    setPrintCart((prev) => [
      ...prev,
      {
        ...job,
        id: `print-cart-${Date.now()}`,
        selected: true,
      },
    ]);
    showToast(`${job.title} masuk ke keranjang cetak!`);
  };

  const handleUpdatePrintCartQty = (id: string, delta: number) => {
    setPrintCart((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleSearchFromHome = (query: string) => {
    setKatalogInitialSearch(query);
    navigate('katalog');
  };

  const handleClaimPromo = () => {
    if (!promoClaimed) {
      setPromoClaimed(true);
      showToast('Promo Mahasiswa Diskon 30% + Free Ongkir aktif!');
    } else {
      navigate('keranjang');
    }
  };

  const handleCompleteCheckout = (paymentMethod: string, totalPaid: number) => {
    const selectedAtk = atkCart.filter((i) => i.selected);
    const selectedPrint = printCart.filter((i) => i.selected);
    const addr = addresses.find((a) => a.id === selectedAddressId) || addresses[0];

    const categories: ('atk' | 'cetak')[] = [];
    if (selectedAtk.length > 0) categories.push('atk');
    if (selectedPrint.length > 0) categories.push('cetak');

    const newOrderId = `#KL-${Math.floor(8822 + Math.random() * 1100)}`;
    const firstTitle =
      selectedPrint[0]?.title || selectedAtk[0]?.name || 'Pesanan Kampus Kilat';
    const orderTitle =
      selectedAtk.length + selectedPrint.length > 1
        ? `${firstTitle} & ${selectedAtk.length + selectedPrint.length - 1} lainnya`
        : firstTitle;

    const newOrder: ActiveOrder = {
      id: newOrderId,
      title: orderTitle,
      categories,
      etaText: '30 mnt lagi',
      etaClock: '15:10 WIB',
      locationLabel: addr.title.replace('Kampus UI Depok - ', ''),
      locationDetail: addr.detail,
      currentStage: 1,
      courierName: 'Bang Rian',
      courierRating: 4.9,
      courierPlate: 'B 4821 TZX',
      courierDistance: '1.8 km dari tujuan',
      totalAmount: totalPaid,
      paymentMethod,
      itemsSummary: [
        ...selectedAtk.map((i) => ({
          label: `${i.name} x${i.quantity}`,
          price: i.unitPrice * i.quantity,
        })),
        ...selectedPrint.map((p) => ({
          label: `${p.title} (${p.summaryMeta})`,
          price: p.unitPrice * p.quantity,
        })),
      ],
      steps: [
        {
          id: 1,
          title: 'Pesanan Diterima',
          time: 'Baru saja',
          description: `Pembayaran ${paymentMethod} telah terverifikasi instan`,
        },
        {
          id: 2,
          title: 'Sedang Diproses',
          time: 'Estimasi +5 mnt',
          description: 'Gerai kampus memproses cetakan & menyiapkan barang',
        },
        {
          id: 3,
          title: 'Sedang Disiapkan',
          time: 'Estimasi +12 mnt',
          description: 'Pesanan dikemas rapi kedap air sebelum diserahkan ke kurir',
        },
        {
          id: 4,
          title: 'Dalam Pengantaran',
          time: 'Estimasi +18 mnt',
          description: `Kurir meluncur menuju ${addr.title}`,
        },
        {
          id: 5,
          title: 'Pesanan Selesai',
          time: 'Perkiraan 15.10',
          description: 'Menunggu serah terima & konfirmasi penerimaan oleh mahasiswa',
        },
      ],
    };

    setActiveOrders((prev) => [newOrder, ...prev]);
    setAtkCart((prev) => prev.filter((i) => !i.selected));
    setPrintCart((prev) => prev.filter((i) => !i.selected));
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        title: `Pesanan ${newOrderId} Diterima!`,
        message: `Pembayaran ${paymentMethod} berhasil. Gerai kampus segera memproses pesananmu.`,
        time: 'Baru saja',
        unread: true,
        targetScreen: 'riwayat',
      },
      ...prev,
    ]);
    showToast(`Pesanan ${newOrderId} berhasil dibuat!`);
    navigate('riwayat');
  };

  const handleAdvanceOrderStage = (orderId: string) => {
    setActiveOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        const nextStage = Math.min(4, o.currentStage + 1);
        return {
          ...o,
          currentStage: nextStage,
          etaText: nextStage === 4 ? '15 mnt lagi' : '22 mnt lagi',
        };
      })
    );
    showToast('Status pesanan diperbarui!');
  };

  const handleConfirmOrderDelivered = (orderId: string) => {
    const order = activeOrders.find((o) => o.id === orderId);
    if (!order) return;

    const historyEntry: HistoryOrder = {
      id: order.id,
      dateLabel: 'Hari ini • Baru selesai',
      title: order.title,
      iconName: order.categories.includes('cetak') ? 'print' : 'architecture',
      totalAmount: order.totalAmount,
      items: order.itemsSummary.map((item) => ({
        label: item.label,
        price: item.price,
      })),
    };

    setActiveOrders((prev) => prev.filter((o) => o.id !== orderId));
    setHistoryOrders((prev) => [historyEntry, ...prev]);
    showToast(`Pesanan ${orderId} selesai & dipindahkan ke Riwayat!`);
  };

  const handleReorderHistory = (order: HistoryOrder) => {
    let addedCount = 0;
    order.items.forEach((item) => {
      if (item.atkProductId) {
        const prod = ATK_PRODUCTS.find((p) => p.id === item.atkProductId);
        if (prod) {
          setAtkCart((prev) => {
            const existing = prev.find((c) => c.productId === prod.id);
            const qty = item.quantity || 1;
            if (existing) {
              return prev.map((c) =>
                c.productId === prod.id
                  ? { ...c, quantity: c.quantity + qty, selected: true }
                  : c
              );
            }
            return [
              ...prev,
              {
                id: `atk-cart-${prod.id}-${Date.now()}-${Math.random()}`,
                productId: prod.id,
                name: prod.name,
                subtitle: prod.spec,
                unitPrice: prod.price,
                quantity: qty,
                selected: true,
                iconName: prod.iconName,
                imageSrc: prod.imageSrc,
                visualType: prod.visualType,
              },
            ];
          });
          addedCount++;
        }
      }
    });

    if (addedCount === 0) {
      setPrintCart((prev) => [
        ...prev,
        {
          id: `print-reorder-${Date.now()}`,
          serviceType: 'print',
          title: order.title,
          badges: ['Pesan Ulang', 'Standar Kampus'],
          summaryMeta: '1 Paket Pesanan',
          unitPrice: order.totalAmount,
          quantity: 1,
          selected: true,
        },
      ]);
    }

    showToast(`Item dari "${order.title}" dimasukkan ke Keranjang!`);
    navigate('keranjang');
  };

  const handleSetPrimaryAddress = (id: string) => {
    setAddresses((prev) =>
      prev.map((a) => ({ ...a, isPrimary: a.id === id }))
    );
    setSelectedAddressId(id);
    showToast('Alamat utama kampus diperbarui.');
  };

  const handleAddAddress = (title: string, detail: string) => {
    const newId = `addr-${Date.now()}`;
    setAddresses((prev) => [
      ...prev.map((a) => ({ ...a, isPrimary: false })),
      { id: newId, title, detail, isPrimary: true },
    ]);
    setSelectedAddressId(newId);
    showToast('Alamat baru disimpan!');
  };

  return (
    <div className="min-h-screen bg-background text-on-surface flex flex-col">
      <TopNav
        currentScreen={currentScreen}
        cartCount={totalCartCount}
        unreadNotifications={unreadNotifications}
        onNavigate={navigate}
        onBack={goBack}
        onOpenNotifications={() => setNotificationsOpen(true)}
        onOpenSettings={() => setProfileSheet('settings')}
      />

      {/* Responsive Container: Mobile 390–512px centered feel, Desktop expansive 6xl multi-column */}
      <main className="flex-1 w-full max-w-lg lg:max-w-6xl mx-auto px-4 lg:px-8 pt-3 lg:pt-6 pb-28 lg:pb-12">
        {currentScreen === 'home' && (
          <HomeScreen
            profile={profile}
            activeOrder={activeOrders[0] || null}
            popularProducts={popularProducts}
            promoClaimed={promoClaimed}
            onClaimPromo={handleClaimPromo}
            onNavigate={navigate}
            onSearchSubmit={handleSearchFromHome}
            onAddAtkToCart={handleAddAtkToCart}
          />
        )}

        {currentScreen === 'katalog' && (
          <KatalogScreen
            products={ATK_PRODUCTS}
            atkCart={atkCart}
            initialSearchQuery={katalogInitialSearch}
            onAddAtkToCart={handleAddAtkToCart}
            onUpdateAtkQty={handleUpdateAtkQtyByProduct}
            onNavigate={navigate}
          />
        )}

        {(currentScreen === 'print' || currentScreen === 'fotokopi') && (
          <PrintServiceScreen
            mode={currentScreen}
            onAddPrintToCart={handleAddPrintToCart}
          />
        )}

        {currentScreen === 'laminating' && (
          <LaminatingScreen onAddPrintToCart={handleAddPrintToCart} />
        )}

        {currentScreen === 'banner' && (
          <BannerScreen onAddPrintToCart={handleAddPrintToCart} />
        )}

        {currentScreen === 'keranjang' && (
          <KeranjangScreen
            atkCart={atkCart}
            printCart={printCart}
            addresses={addresses}
            selectedAddressId={selectedAddressId}
            deliverySlots={DELIVERY_SLOTS}
            selectedSlotId={selectedSlotId}
            promoClaimed={promoClaimed}
            onToggleAtkItem={(id) =>
              setAtkCart((prev) =>
                prev.map((i) => (i.id === id ? { ...i, selected: !i.selected } : i))
              )
            }
            onToggleAllAtk={(checked) =>
              setAtkCart((prev) => prev.map((i) => ({ ...i, selected: checked })))
            }
            onUpdateAtkCartQty={handleUpdateAtkCartQty}
            onTogglePrintItem={(id) =>
              setPrintCart((prev) =>
                prev.map((i) => (i.id === id ? { ...i, selected: !i.selected } : i))
              )
            }
            onToggleAllPrint={(checked) =>
              setPrintCart((prev) => prev.map((i) => ({ ...i, selected: checked })))
            }
            onUpdatePrintCartQty={handleUpdatePrintCartQty}
            onSelectAddress={setSelectedAddressId}
            onSelectSlot={setSelectedSlotId}
            onNavigate={navigate}
            onCompleteCheckout={handleCompleteCheckout}
          />
        )}

        {currentScreen === 'riwayat' && (
          <RiwayatScreen
            activeOrders={activeOrders}
            historyOrders={historyOrders}
            onAdvanceOrderStage={handleAdvanceOrderStage}
            onConfirmOrderDelivered={handleConfirmOrderDelivered}
            onReorderHistory={handleReorderHistory}
          />
        )}

        {currentScreen === 'profil' && (
          <ProfilScreen
            profile={profile}
            addresses={addresses}
            onUpdateProfile={(next) => {
              setProfile(next);
              showToast('Profil berhasil diperbarui!');
            }}
            onSetPrimaryAddress={handleSetPrimaryAddress}
            onAddAddress={handleAddAddress}
            activeSheet={profileSheet}
            onSetActiveSheet={setProfileSheet}
            onLogout={() => {
              showToast('Berhasil keluar. Mengarahkan ke Beranda...');
              navigate('home');
            }}
          />
        )}
      </main>

      <BottomNav
        currentScreen={currentScreen}
        cartCount={totalCartCount}
        hasActiveOrder={activeOrders.length > 0}
        onNavigate={navigate}
      />

      <NotificationModal
        isOpen={notificationsOpen}
        notifications={notifications}
        onClose={() => setNotificationsOpen(false)}
        onMarkAllRead={() => {
          setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
          showToast('Semua notifikasi ditandai sudah dibaca');
        }}
        onSelectNotification={(notif) => {
          setNotifications((prev) =>
            prev.map((n) => (n.id === notif.id ? { ...n, unread: false } : n))
          );
          setNotificationsOpen(false);
          if (notif.targetScreen) navigate(notif.targetScreen);
        }}
      />

      {/* Global Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          className="fixed top-16 lg:top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 bg-inverse-surface text-inverse-on-surface rounded-xl shadow-2xl flex items-center gap-2 text-xs font-semibold max-w-[90vw]"
        >
          <Icon name="check_circle" className="text-tertiary-fixed text-[18px] shrink-0" />
          <span className="truncate">{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
