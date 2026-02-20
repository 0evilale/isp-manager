import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session || (session.user.role !== "ADMIN" && session.user.role !== "COBRADOR")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const customerId = searchParams.get("customerId");
  const limit = parseInt(searchParams.get("limit") ?? "100");

  const payments = await prisma.payment.findMany({
    where: customerId ? { customerId } : {},
    include: {
      customer: { select: { name: true } },
      collectedBy: { select: { name: true } },
    },
    orderBy: { paidAt: "desc" },
    take: limit,
  });

  return NextResponse.json(payments);
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session || (session.user.role !== "ADMIN" && session.user.role !== "COBRADOR")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { customerId, billingMonth, billingYear, amount, notes } = body;

  if (!customerId || !billingMonth || !billingYear || !amount) {
    return NextResponse.json({ error: "Campos requeridos faltantes" }, { status: 400 });
  }

  // Check for duplicate payment
  const existing = await prisma.payment.findFirst({
    where: { customerId, billingMonth: parseInt(billingMonth), billingYear: parseInt(billingYear) },
  });

  if (existing) {
    return NextResponse.json(
      { error: `Ya existe un pago registrado para ese período` },
      { status: 409 }
    );
  }

  const payment = await prisma.payment.create({
    data: {
      customerId,
      collectedById: session.user.id, // Injected from JWT, never from body
      billingMonth: parseInt(billingMonth),
      billingYear: parseInt(billingYear),
      amount: parseFloat(amount),
      notes: notes || null,
    },
    include: {
      customer: { select: { name: true } },
      collectedBy: { select: { name: true } },
    },
  });

  return NextResponse.json(payment, { status: 201 });
}
