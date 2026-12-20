import type {
  Vendor,
  Branch,
  Product,
  Category,
  ModifierGroup,
  Order,
  Earnings,
  Settlement,
  BankAccount,
  TeamMember,
  Notification,
  Review,
  OnboardingData,
} from "@/types";

export interface AuthenticationGateway {
  signIn(email: string, password: string): Promise<{ user: Vendor | null; error?: string }>;
  signUp(data: Partial<Vendor> & { password: string }): Promise<{ user: Vendor | null; error?: string }>;
  verifyOtp(code: string): Promise<{ ok: boolean; user: Vendor | null }>;
  signOut(): void;
  isAuthenticated(): boolean;
}

export interface VendorProfileGateway {
  get(): Vendor;
  update(patch: Partial<Vendor>): void;
}

export interface VendorOnboardingGateway {
  get(): OnboardingData;
  setStep(step: number): void;
  update(patch: Partial<OnboardingData>): void;
  uploadDoc(key: string): Promise<{ ok: boolean }>;
  verifyBank(accountNumber: string): Promise<{ ok: boolean; accountName?: string }>;
  complete(): void;
}

export interface VendorOrdersGateway {
  list(): Order[];
  accept(orderId: string, prepMin: number): void;
  reject(orderId: string, reason: string): void;
  advance(orderId: string): void;
  assignRider(orderId: string, riderId: string): void;
}

export interface CatalogGateway {
  listProducts(): Product[];
  listCategories(): Category[];
  listModifierGroups(): ModifierGroup[];
  toggleProduct(id: string): void;
  updateProduct(id: string, patch: Partial<Product>): void;
  addCategory(name: string): Category;
}

export interface AvailabilityGateway {
  setStatus(branchId: string, status: "open" | "closed" | "paused" | "capacity"): void;
  setPrepTime(branchId: string, minutes: number): void;
  bumpPrepTime(minutes: number): void;
}

export interface BranchGateway {
  list(): Branch[];
  switchBranch(id: string): void;
  getActive(): Branch;
}

export interface EarningsGateway {
  get(): Earnings;
}

export interface SettlementGateway {
  list(): Settlement[];
  listBankAccounts(): BankAccount[];
  addBankAccount(account: BankAccount): void;
  requestInstantPayout(): Promise<{ ok: boolean; reference: string }>;
}

export interface TeamGateway {
  list(): TeamMember[];
  invite(member: Partial<TeamMember>): void;
  remove(id: string): void;
  updateRole(id: string, role: TeamMember["role"]): void;
}

export interface NotificationGateway {
  list(): Notification[];
  markAllRead(): void;
  markRead(id: string): void;
}

export interface SupportGateway {
  openTicket(subject: string, message: string): Promise<{ ok: boolean; ticketId: string }>;
}

export interface AnalyticsGateway {
  reviews(): Review[];
  replyToReview(id: string, reply: string): void;
  salesTrend(): { day: string; revenue: number; orders: number }[];
  busyHours(): { hour: string; orders: number; revenue: number }[];
}

export interface GatewayCollection {
  auth: AuthenticationGateway;
  profile: VendorProfileGateway;
  onboarding: VendorOnboardingGateway;
  orders: VendorOrdersGateway;
  catalog: CatalogGateway;
  availability: AvailabilityGateway;
  branches: BranchGateway;
  earnings: EarningsGateway;
  settlements: SettlementGateway;
  team: TeamGateway;
  notifications: NotificationGateway;
  support: SupportGateway;
  analytics: AnalyticsGateway;
}