export type ScreenId =
  | 'home'
  | 'katalog'
  | 'print'
  | 'fotokopi'
  | 'laminating'
  | 'banner'
  | 'keranjang'
  | 'riwayat'
  | 'profil';

export type AtkCategory =
  | 'Semua'
  | 'ATK Harian'
  | 'Bahan Maket & Seni'
  | 'Kertas & Buku'
  | 'Peralatan Gambar';

export interface AtkProduct {
  id: string;
  name: string;
  shortDesc: string;
  spec: string;
  price: number;
  unitLabel?: string;
  rating: number;
  reviewCount: number;
  category: Exclude<AtkCategory, 'Semua'>;
  isPopular?: boolean;
  isBestSeller?: boolean;
  visualType: 'image' | 'manila' | 'drawing_set' | 'tape' | 'marker';
  imageSrc?: string;
  iconName: string;
}

export interface AtkCartItem {
  id: string;
  productId: string;
  name: string;
  subtitle: string;
  unitPrice: number;
  quantity: number;
  selected: boolean;
  iconName: string;
  imageSrc?: string;
  visualType?: AtkProduct['visualType'];
}

export type PrintServiceType = 'print' | 'fotokopi' | 'laminating' | 'banner';

export interface PrintCartItem {
  id: string;
  serviceType: PrintServiceType;
  title: string;
  badges: string[];
  summaryMeta: string;
  unitPrice: number;
  quantity: number;
  selected: boolean;
  notes?: string;
}

export interface OrderStep {
  id: number;
  title: string;
  time: string;
  description: string;
}

export interface ActiveOrder {
  id: string;
  title: string;
  categories: ('atk' | 'cetak')[];
  etaText: string;
  etaClock: string;
  locationLabel: string;
  locationDetail: string;
  currentStage: number; // 1 to 5
  courierName: string;
  courierRating: number;
  courierPlate: string;
  courierDistance: string;
  totalAmount: number;
  paymentMethod: string;
  itemsSummary: { label: string; price: number }[];
  steps: OrderStep[];
}

export interface HistoryOrder {
  id: string;
  dateLabel: string;
  title: string;
  iconName: string;
  totalAmount: number;
  items: {
    label: string;
    price: number;
    atkProductId?: string;
    quantity?: number;
  }[];
}

export interface CampusAddress {
  id: string;
  title: string;
  detail: string;
  isPrimary: boolean;
}

export interface UserProfile {
  name: string;
  department: string;
  semester: string;
  campus: string;
  phone: string;
  email: string;
  vipBadge: string;
  avatarUrl: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
  unread: boolean;
  targetScreen?: ScreenId;
}
