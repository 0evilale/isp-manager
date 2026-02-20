export type UserRole = "ADMIN" | "COBRADOR";
export type CustomerStatus = "ACTIVE" | "SUSPENDED" | "INACTIVE";
export type EquipmentType = "ROUTER" | "ANTENNA" | "OTHER";
export type UserType = "STAFF" | "CUSTOMER";

export interface BillingPeriod {
  month: number;
  year: number;
}

export interface UnpaidPeriod extends BillingPeriod {
  label: string;
}

export interface DashboardStats {
  revenueThisMonth: number;
  revenueLastMonth: number;
  revenueGrowth: number;
  activeCustomers: number;
  overdueCustomers: number;
  revenueByMonth: { month: string; revenue: number }[];
  topDebtors: {
    id: string;
    name: string;
    phone: string;
    sector: string | null;
    unpaidMonths: number;
    planPrice: number;
  }[];
  recentPayments: {
    id: string;
    customerName: string;
    amount: number;
    billingMonth: number;
    billingYear: number;
    paidAt: string;
    collectedByName: string;
  }[];
}
