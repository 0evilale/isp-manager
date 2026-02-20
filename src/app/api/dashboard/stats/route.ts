import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isOverdue, countUnpaidMonths, getCurrentBillingPeriod } from "@/lib/billing";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const now = new Date();
  const thisMonth = now.getMonth() + 1;
  const thisYear = now.getFullYear();
  const lastMonth = thisMonth === 1 ? 12 : thisMonth - 1;
  const lastMonthYear = thisMonth === 1 ? thisYear - 1 : thisYear;

  // Revenue this month
  const revenueThisMonthData = await prisma.payment.aggregate({
    where: { billingMonth: thisMonth, billingYear: thisYear },
    _sum: { amount: true },
  });
  const revenueThisMonth = revenueThisMonthData._sum.amount ?? 0;

  // Revenue last month
  const revenueLastMonthData = await prisma.payment.aggregate({
    where: { billingMonth: lastMonth, billingYear: lastMonthYear },
    _sum: { amount: true },
  });
  const revenueLastMonth = revenueLastMonthData._sum.amount ?? 0;

  const revenueGrowth =
    revenueLastMonth > 0
      ? ((revenueThisMonth - revenueLastMonth) / revenueLastMonth) * 100
      : 0;

  // Active customers
  const activeCustomers = await prisma.customer.count({ where: { status: "ACTIVE" } });

  // Overdue customers (calculate in memory using billing logic)
  const activeCustomersWithPayments = await prisma.customer.findMany({
    where: { status: "ACTIVE" },
    select: {
      id: true,
      name: true,
      phone: true,
      sector: true,
      planPrice: true,
      billingDay: true,
      joinedAt: true,
      payments: {
        select: { billingMonth: true, billingYear: true },
        orderBy: [{ billingYear: "desc" }, { billingMonth: "desc" }],
      },
    },
  });

  const overdueCandidates = activeCustomersWithPayments.filter((c) =>
    isOverdue(c.billingDay, c.payments)
  );
  const overdueCustomers = overdueCandidates.length;

  // Top 10 debtors
  const topDebtors = overdueCandidates
    .map((c) => ({
      id: c.id,
      name: c.name,
      phone: c.phone,
      sector: c.sector,
      unpaidMonths: countUnpaidMonths(c.billingDay, c.payments, c.joinedAt),
      planPrice: c.planPrice,
    }))
    .sort((a, b) => b.unpaidMonths - a.unpaidMonths)
    .slice(0, 10);

  // Revenue last 6 months
  const revenueByMonth: { month: string; revenue: number }[] = [];
  const monthNames = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];

  for (let i = 5; i >= 0; i--) {
    let m = thisMonth - i;
    let y = thisYear;
    if (m <= 0) {
      m += 12;
      y -= 1;
    }

    const data = await prisma.payment.aggregate({
      where: { billingMonth: m, billingYear: y },
      _sum: { amount: true },
    });

    revenueByMonth.push({
      month: `${monthNames[m - 1]} ${y}`,
      revenue: data._sum.amount ?? 0,
    });
  }

  // Recent payments
  const recentPaymentsData = await prisma.payment.findMany({
    take: 10,
    orderBy: { paidAt: "desc" },
    include: {
      customer: { select: { name: true } },
      collectedBy: { select: { name: true } },
    },
  });

  const recentPayments = recentPaymentsData.map((p) => ({
    id: p.id,
    customerName: p.customer.name,
    amount: p.amount,
    billingMonth: p.billingMonth,
    billingYear: p.billingYear,
    paidAt: p.paidAt.toISOString(),
    collectedByName: p.collectedBy.name,
  }));

  return NextResponse.json({
    revenueThisMonth,
    revenueLastMonth,
    revenueGrowth,
    activeCustomers,
    overdueCustomers,
    revenueByMonth,
    topDebtors,
    recentPayments,
  });
}
