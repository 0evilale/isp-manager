import { BillingPeriod, UnpaidPeriod } from "@/types";

/**
 * Gets the effective billing day for months with fewer days (e.g., billingDay=31 in Feb → 28/29)
 */
export function getEffectiveBillingDay(billingDay: number, year: number, month: number): number {
  const daysInMonth = new Date(year, month, 0).getDate();
  return Math.min(billingDay, daysInMonth);
}

/**
 * Returns the current billing period {month, year} based on the customer's billing day.
 * If today is BEFORE the billing day, the current period is the previous month.
 * If today is ON or AFTER the billing day, the current period is the current month.
 */
export function getCurrentBillingPeriod(billingDay: number): BillingPeriod {
  const today = new Date();
  const todayDay = today.getDate();
  const todayMonth = today.getMonth() + 1; // 1-12
  const todayYear = today.getFullYear();

  const effectiveDay = getEffectiveBillingDay(billingDay, todayYear, todayMonth);

  if (todayDay >= effectiveDay) {
    // Period is current month
    return { month: todayMonth, year: todayYear };
  } else {
    // Period is previous month
    if (todayMonth === 1) {
      return { month: 12, year: todayYear - 1 };
    }
    return { month: todayMonth - 1, year: todayYear };
  }
}

/**
 * Checks if a customer has not paid for the current billing period.
 */
export function isOverdue(
  billingDay: number,
  payments: { billingMonth: number; billingYear: number }[]
): boolean {
  const current = getCurrentBillingPeriod(billingDay);
  return !payments.some(
    (p) => p.billingMonth === current.month && p.billingYear === current.year
  );
}

/**
 * Counts how many consecutive months a customer has not paid (starting from current period going back).
 * Stops counting when it finds a paid month or reaches joinedAt.
 */
export function countUnpaidMonths(
  billingDay: number,
  payments: { billingMonth: number; billingYear: number }[],
  joinedAt: Date
): number {
  const current = getCurrentBillingPeriod(billingDay);
  let count = 0;
  let { month, year } = current;
  const joinYear = joinedAt.getFullYear();
  const joinMonth = joinedAt.getMonth() + 1;

  // Limit to 24 months lookback
  for (let i = 0; i < 24; i++) {
    // Don't go before joinedAt
    if (year < joinYear || (year === joinYear && month < joinMonth)) break;

    const paid = payments.some((p) => p.billingMonth === month && p.billingYear === year);
    if (paid) break;

    count++;

    // Go to previous month
    if (month === 1) {
      month = 12;
      year--;
    } else {
      month--;
    }
  }

  return count;
}

/**
 * Returns list of unpaid billing periods from oldest to newest (for payment form pre-fill).
 * Stops at joinedAt or at 24 months lookback.
 */
export function getUnpaidPeriods(
  billingDay: number,
  payments: { billingMonth: number; billingYear: number }[],
  joinedAt: Date
): UnpaidPeriod[] {
  const current = getCurrentBillingPeriod(billingDay);
  const unpaid: UnpaidPeriod[] = [];
  let { month, year } = current;
  const joinYear = joinedAt.getFullYear();
  const joinMonth = joinedAt.getMonth() + 1;

  const monthNames = [
    "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
    "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
  ];

  for (let i = 0; i < 24; i++) {
    if (year < joinYear || (year === joinYear && month < joinMonth)) break;

    const paid = payments.some((p) => p.billingMonth === month && p.billingYear === year);
    if (!paid) {
      unpaid.push({
        month,
        year,
        label: `${monthNames[month - 1]} ${year}`,
      });
    }

    if (month === 1) {
      month = 12;
      year--;
    } else {
      month--;
    }
  }

  return unpaid.reverse();
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
  }).format(amount);
}

export function getMonthName(month: number): string {
  const names = [
    "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
    "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
  ];
  return names[month - 1] ?? "";
}
