import { create } from "zustand";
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
  Connectivity,
  StoreStatus,
} from "@/types";
import {
  VENDOR,
  BRANCHES,
  PRODUCTS,
  CATEGORIES,
  MODIFIER_GROUPS,
  ORDERS,
  EARNINGS,
  SETTLEMENTS,
  BANK_ACCOUNTS,
  TEAM,
  NOTIFICATIONS,
  REVIEWS,
  ONBOARDING,
} from "@/fixtures/mockData";

interface CraveState {
  // auth
  authenticated: boolean;
  // vendor
  vendor: Vendor;
  // branches
  branches: Branch[];
  activeBranchId: string;
  // connectivity
  connectivity: Connectivity;
  soundOn: boolean;
  // orders
  orders: Order[];
  // catalog
  products: Product[];
  categories: Category[];
  modifierGroups: ModifierGroup[];
  // finance
  earnings: Earnings;
  settlements: Settlement[];
  bankAccounts: BankAccount[];
  // team
  team: TeamMember[];
  // notifications
  notifications: Notification[];
  // reviews
  reviews: Review[];
  // onboarding
  onboarding: OnboardingData;
  // derived
  activeNewOrders: number;

  // actions
  signIn: () => void;
  signUp: () => void;
  signOut: () => void;
  completeOnboarding: () => void;
  setOnboarding: (patch: Partial<OnboardingData>) => void;
  setOnboardingStep: (step: number) => void;
  uploadDoc: (key: string) => void;
  verifyBank: (accountNumber: string) => void;
  setConnectivity: (c: Connectivity) => void;
  toggleSound: () => void;
  setStoreStatus: (status: StoreStatus) => void;
  setPrepTime: (minutes: number) => void;
  bumpPrepTime: (minutes: number) => void;
  switchBranch: (id: string) => void;
  acceptOrder: (orderId: string, prepMin: number) => void;
  rejectOrder: (orderId: string, reason: string) => void;
  advanceOrder: (orderId: string) => void;
  toggleProduct: (id: string) => void;
  updateProduct: (id: string, patch: Partial<Product>) => void;
  addCategory: (name: string) => void;
  addModifierGroup: (g: ModifierGroup) => void;
  addBankAccount: (account: BankAccount) => void;
  requestInstantPayout: () => void;
  inviteMember: (m: Partial<TeamMember>) => void;
  removeMember: (id: string) => void;
  updateMemberRole: (id: string, role: TeamMember["role"]) => void;
  markAllNotificationsRead: () => void;
  markNotificationRead: (id: string) => void;
  replyToReview: (id: string, reply: string) => void;
  simulateIncomingOrder: () => void;
}

let simCounter = 4822;

const prepStatusSequence: Record<string, Order["status"]> = {
  new: "accepted",
  accepted: "preparing",
  preparing: "ready",
  ready: "picked_up",
  picked_up: "delivered",
};

export const useCraveStore = create<CraveState>((set) => ({
  authenticated: true,
  vendor: VENDOR,
  branches: BRANCHES,
  activeBranchId: "b_vi",
  connectivity: "online",
  soundOn: true,
  orders: ORDERS,
  products: PRODUCTS,
  categories: CATEGORIES,
  modifierGroups: MODIFIER_GROUPS,
  earnings: EARNINGS,
  settlements: SETTLEMENTS,
  bankAccounts: BANK_ACCOUNTS,
  team: TEAM,
  notifications: NOTIFICATIONS,
  reviews: REVIEWS,
  onboarding: ONBOARDING,
  activeNewOrders: ORDERS.filter((o) => o.status === "new").length,

  signIn: () => set({ authenticated: true }),
  signUp: () => set({ authenticated: true }),
  signOut: () => set({ authenticated: false }),
  completeOnboarding: () =>
    set((s) => ({
      vendor: { ...s.vendor, onboardingPercent: 100, verification: "verified" },
      onboarding: { ...s.onboarding, step: 8 },
    })),
  setOnboarding: (patch) => set((s) => ({ onboarding: { ...s.onboarding, ...patch } })),
  setOnboardingStep: (step) => set((s) => ({ onboarding: { ...s.onboarding, step } })),
  uploadDoc: (key) =>
    set((s) => ({
      onboarding: {
        ...s.onboarding,
        docs: s.onboarding.docs.map((d) => (d.key === key ? { ...d, status: "verified" } : d)),
      },
    })),
  verifyBank: (accountNumber) =>
    set((s) => ({
      onboarding: {
        ...s.onboarding,
        bank: { ...s.onboarding.bank, accountNumber, verified: accountNumber.length >= 10, accountName: "Naija Flavour Kitchen Ltd" },
      },
    })),

  setConnectivity: (c) => set({ connectivity: c }),
  toggleSound: () => set((s) => ({ soundOn: !s.soundOn })),
  setStoreStatus: (status) =>
    set((s) => ({
      branches: s.branches.map((b) => (b.id === s.activeBranchId ? { ...b, status } : b)),
    })),
  setPrepTime: (minutes) =>
    set((s) => ({
      branches: s.branches.map((b) => (b.id === s.activeBranchId ? { ...b, prepTimeMin: minutes } : b)),
    })),
  bumpPrepTime: (minutes) =>
    set((s) => ({
      branches: s.branches.map((b) =>
        b.id === s.activeBranchId ? { ...b, prepTimeMin: b.prepTimeMin + minutes } : b,
      ),
    })),
  switchBranch: (id) => set({ activeBranchId: id }),

  acceptOrder: (orderId, prepMin) =>
    set((s) => {
      const wasNew = s.orders.find((o) => o.id === orderId)?.status === "new";
      return {
        orders: s.orders.map((o) =>
          o.id === orderId
            ? {
                ...o,
                status: "accepted",
                acceptedAt: new Date().toISOString(),
                prepTtlMin: prepMin,
              }
            : o,
        ),
        activeNewOrders: wasNew ? Math.max(0, s.activeNewOrders - 1) : s.activeNewOrders,
      };
    }),
  rejectOrder: (orderId, reason) =>
    set((s) => {
      const wasNew = s.orders.find((o) => o.id === orderId)?.status === "new";
      return {
        orders: s.orders.map((o) => (o.id === orderId ? { ...o, status: "rejected", rejectReason: reason } : o)),
        activeNewOrders: wasNew ? Math.max(0, s.activeNewOrders - 1) : s.activeNewOrders,
      };
    }),
  advanceOrder: (orderId) =>
    set((s) => ({
      orders: s.orders.map((o) => {
        if (o.id !== orderId) return o;
        const next = prepStatusSequence[o.status];
        return next ? { ...o, status: next } : o;
      }),
    })),

  toggleProduct: (id) =>
    set((s) => ({
      products: s.products.map((p) => (p.id === id ? { ...p, available: !p.available } : p)),
    })),
  updateProduct: (id, patch) =>
    set((s) => ({
      products: s.products.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    })),
  addCategory: (name) =>
    set((s) => {
      const c: Category = { id: `c_${Date.now()}`, name };
      return { categories: [...s.categories, c] };
    }),
  addModifierGroup: (g) => set((s) => ({ modifierGroups: [...s.modifierGroups, g] })),

  addBankAccount: (account) =>
    set((s) => ({
      bankAccounts: [...s.bankAccounts, { ...account, verified: account.accountNumber.length >= 10 }],
    })),
  requestInstantPayout: () =>
    set((s) => ({
      settlements: [
        {
          id: `s_${Date.now()}`,
          reference: `STL-${Math.floor(1000 + Math.random() * 9000)}`,
          amount: s.earnings.availableBalance,
          status: "processing",
          payoutDate: new Date().toISOString().slice(0, 10),
          method: "Paystack",
          bankName: s.bankAccounts[0]?.bankName ?? "GTBank",
          accountLast4: s.bankAccounts[0]?.accountNumber.slice(-4) ?? "0000",
        },
        ...s.settlements,
      ],
      earnings: { ...s.earnings, availableBalance: 0, pendingBalance: s.earnings.availableBalance + s.earnings.pendingBalance },
    })),
  inviteMember: (m) =>
    set((s) => {
      const member: TeamMember = {
        id: `t_${Date.now()}`,
        name: m.name ?? "New Member",
        email: m.email ?? "",
        role: m.role ?? "kitchen",
        phone: m.phone ?? "",
        lastActive: "Invited",
      };
      return { team: [...s.team, member] };
    }),
  removeMember: (id) => set((s) => ({ team: s.team.filter((t) => t.id !== id) })),
  updateMemberRole: (id, role) =>
    set((s) => ({ team: s.team.map((t) => (t.id === id ? { ...t, role } : t)) })),

  markAllNotificationsRead: () =>
    set((s) => ({ notifications: s.notifications.map((n) => ({ ...n, read: true })) })),
  markNotificationRead: (id) =>
    set((s) => ({ notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)) })),
  replyToReview: (id, reply) =>
    set((s) => ({ reviews: s.reviews.map((r) => (r.id === id ? { ...r, replied: true, reply } : r)) })),

  simulateIncomingOrder: () =>
    set((s) => {
      const activeNew = s.orders.filter((o) => o.status === "new").length;
      const pool = s.products.filter((p) => p.available);
      const pick = pool[Math.floor(Math.random() * pool.length)];
      const qty = Math.ceil(Math.random() * 2);
      const names = ["Aisha B.", "Dare O.", "Lola M.", "Ibrahim K.", "Chiamaka U.", "Tobi A."];
      const customer = names[Math.floor(Math.random() * names.length)];
      const ref = `CRV-${simCounter++}`;
      const subtotal = pick.price * qty;
      const deliveryFee = Math.random() > 0.3 ? 800 : 0;
      const order: Order = {
        id: `o_live_${Date.now()}`,
        ref,
        customerName: customer,
        customerPhone: "+234 80x xxx xxxx",
        deliveredTo: "Crave pickup & delivery route",
        items: [{ id: `oi_${Date.now()}`, productName: pick.name, qty, unitPrice: pick.price, modifiers: [] }],
        subtotal,
        deliveryFee,
        serviceFee: 0,
        total: subtotal + deliveryFee,
        payment: Math.random() > 0.5 ? "card" : "transfer",
        status: "new",
        placedAt: new Date().toISOString(),
        type: "delivery",
        prepTtlMin: 20,
      };
      const notification: Notification = {
        id: `n_${Date.now()}`,
        title: `New order ${ref}`,
        body: `${pick.name} x${qty} from ${customer}`,
        time: "now",
        read: false,
        kind: "order",
      };
      return { orders: [order, ...s.orders], notifications: [notification, ...s.notifications], activeNewOrders: activeNew + 1 };
    }),
}));

// Live simulation: tick once per second to advance prep countdowns and auto-generate orders
export function startLiveSimulation() {
  const intervalId = window.setInterval(() => {
    const s = useCraveStore.getState();
    if (!s.authenticated || s.connectivity !== "online") return;

    // Random incoming order every ~18s
    if (Math.random() < 0.06) {
      s.simulateIncomingOrder();
    }
  }, 1000);

  return () => {
    window.clearInterval(intervalId);
  };
}

