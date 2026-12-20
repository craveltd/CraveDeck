export type StoreStatus = "open" | "closed" | "paused" | "capacity";
export type Connectivity = "online" | "reconnecting" | "offline";
export type OrderStatus =
  | "new"
  | "accepted"
  | "preparing"
  | "ready"
  | "picked_up"
  | "delivered"
  | "rejected";
export type PaymentMethod = "card" | "cash" | "transfer";
export type BusinessType =
  | "restaurant"
  | "cloud_kitchen"
  | "grocery"
  | "convenience"
  | "retail";
export type BusinessStructure = "sole" | "partnership" | "ltd" | "company";
export type VerificationStatus = "pending" | "verified" | "rejected";
export type TeamRole = "manager" | "kitchen" | "cashier";

export interface Vendor {
  id: string;
  businessName: string;
  ownerName: string;
  email: string;
  phone: string;
  businessType: BusinessType;
  structure: BusinessStructure;
  tier: "Standard" | "Champion" | "Elite";
  commissionRate: number; // 0.08 = 8%
  onboardingPercent: number;
  verification: VerificationStatus;
  suspended: boolean;
  suspendedReason?: string;
  joinedAt: string;
}

export interface Branch {
  id: string;
  name: string;
  address: string;
  city: string;
  status: StoreStatus;
  prepTimeMin: number;
  capacity: number;
  activeOrdersCount: number;
}

export interface ModifierOption {
  id: string;
  label: string;
  price: number;
}

export interface ModifierGroup {
  id: string;
  name: string;
  required: boolean;
  min: number;
  max: number;
  options: ModifierOption[];
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  categoryId: string;
  available: boolean;
  stock: number;
  popular: boolean;
  modifierGroupIds: string[];
  prepTimeMin: number;
}

export interface Category {
  id: string;
  name: string;
}

export interface OrderItem {
  id: string;
  productName: string;
  qty: number;
  unitPrice: number;
  modifiers: string[];
}

export interface Rider {
  id: string;
  name: string;
  provider: "Crave Express" | "Kwik" | "Gokada";
  vehicle: string;
  etaMin: number | null;
  status: "assigned" | "en_route" | "arrived" | "delivering" | "delivered";
}

export interface Order {
  id: string;
  ref: string;
  customerName: string;
  customerPhone: string;
  deliveredTo: string;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  serviceFee: number;
  total: number;
  payment: PaymentMethod;
  status: OrderStatus;
  placedAt: string;
  acceptedAt?: string;
  type: "delivery" | "pickup";
  rider?: Rider;
  prepTtlMin: number;
  rejectReason?: string;
  note?: string;
}

export interface Earnings {
  gross: number;
  craveFees: number;
  deliveryFees: number;
  net: number;
  availableBalance: number;
  pendingBalance: number;
  periodOrders: number;
  avgOrderValue: number;
}

export interface Settlement {
  id: string;
  reference: string;
  amount: number;
  status: "scheduled" | "processing" | "paid" | "failed";
  payoutDate: string;
  method: "Paystack" | "Flutterwave";
  bankName: string;
  accountLast4: string;
}

export interface BankAccount {
  bankName: string;
  accountNumber: string;
  accountName: string;
  verified: boolean;
  primary: boolean;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: TeamRole;
  phone: string;
  lastActive: string;
}

export interface Notification {
  id: string;
  title: string;
  body: string;
  time: string;
  read: boolean;
  kind: "order" | "review" | "system" | "settlement";
}

export interface Review {
  id: string;
  customer: string;
  rating: number;
  comment: string;
  date: string;
  replied: boolean;
  reply?: string;
}

export interface SalesPoint {
  hour: string;
  orders: number;
  revenue: number;
}

export interface OnboardingDoc {
  key: string;
  label: string;
  status: VerificationStatus;
}

export interface OnboardingData {
  step: number;
  businessType: BusinessType;
  structure: BusinessStructure;
  workflow: string;
  businessName: string;
  address: string;
  city: string;
  phone: string;
  email: string;
  docs: OnboardingDoc[];
  bank: BankAccount;
  catalogHint: string;
}