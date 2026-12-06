
export enum CategoryType {
  DISCOUNTED = 'Discounted',
  CAPPUCCINO = 'Cappuccino',
  LATTE = 'Latte',
  ESPRESSO = 'Espresso',
  MOCHA = 'Mocha',
  PREVIOUS_ORDERS = 'PreviousOrders'
}

export interface ProductOptions {
  size: 'S' | 'M' | 'L';
  sugar: '0%' | '50%' | '100%';
  milk: 'بدون شیر' | 'معمولی' | 'جو دوسر' | 'سویا';
  syrupType: 'وانیل' | 'کارامل' | 'فندق' | 'بدون سیروپ';
  syrupAmount: '۰' | '۱' | '۲';
}

export interface ApiCategory {
  id: number;
  name: string;
  slug: string;
  priority: number;
  is_active: boolean;
}

export interface Category {
  id: string;
  apiId?: number;
  name: string;
  label: string;
  slug?: string;
  priority?: number;
  is_active?: boolean;
  icon: string;
}

export interface ApiProduct {
  id: number;
  name: string;
  code: string;
  description: string | null;
  category_ids: number[];
  image_url: string | null;
  price: { price: number | null } | number | null;
}

export interface ApiProductsResponse {
  items: ApiProduct[];
  total: number;
  page: number;
  page_size: number;
}

export interface Product {
  id: string;
  code?: string;
  name: string;
  subName: string;
  price: number | null; // قیمت نهایی (در صورت null بودن غیرفعال است)
  originalPrice?: number; // قیمت قبل از تخفیف (اختیاری)
  discountPercent?: number; // درصد تخفیف (اختیاری)
  rating: number;
  image: string;
  category: CategoryType | string;
  categoryIds?: number[];
  description: string;
  volume: string;
  isAvailable?: boolean;
}

export interface CartItem extends Product {
  quantity: number;
  selectedOptions?: ProductOptions;
  cartId: string;
  pointsEach?: number;
  note?: string;
}

export interface UserProfile {
  fullName: string;
  mobile: string;
  birthDate: string;
  tier: 'bronze' | 'silver' | 'gold';
  points: number;
}

export interface OrderTimelineStep {
  id: string;
  stepNumber: number;
  title: string;
  desc: string;
  time?: string;
  status: 'completed' | 'current' | 'upcoming';
}

export interface Order {
  id: string;
  date: string;
  time?: string;
  items: CartItem[];
  totalPrice: number;
  discount?: number;
  status: 'delivered' | 'pending' | 'canceled';
  points: number;
  paymentMethod: 'نقدی' | 'درگاه بانکی' | 'عضویت';
  address?: string;
  tableNumber?: string;
  orderType?: 'در کافه' | 'بیرون‌بر' | 'ارسال با پیک';
  estimatedDelivery?: string;
  currentStepIndex?: number;
  timeline?: OrderTimelineStep[];
  summary?: {
    subtotal: number;
    delivery: number;
    discount: number;
    total: number;
  };
}


export interface Table {
  id: number;
  number: string;
  capacity: number;
  zone: 'سالن اصلی' | 'تراس' | 'بخش VIP';
  isReserved: boolean;
  reservedBy?: string;
  reserveTime?: string;
  reservePurpose?: string;
  features: string[];
}

export interface CafeStatus {
  isClosed: boolean;
  workingHoursText: string;
  isClosedOverride: boolean | null;
}

