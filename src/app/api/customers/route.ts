import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function GET(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session || (session.user.role !== "ADMIN" && session.user.role !== "COBRADOR")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const search = searchParams.get("search") ?? "";
  const sector = searchParams.get("sector") ?? "";
  const status = searchParams.get("status") ?? "";

  const where: Record<string, unknown> = {};

  if (search) {
    where.OR = [
      { name: { contains: search } },
      { phone: { contains: search } },
      { email: { contains: search } },
      { assignedIP: { contains: search } },
    ];
  }
  if (sector) where.sector = sector;
  if (status) where.status = status;

  const customers = await prisma.customer.findMany({
    where,
    include: {
      payments: {
        select: { billingMonth: true, billingYear: true },
        orderBy: [{ billingYear: "desc" }, { billingMonth: "desc" }],
      },
      _count: { select: { equipment: true } },
    },
    orderBy: { name: "asc" },
  });

  return NextResponse.json(customers);
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const {
    name, address, phone, email, planName, planSpeed, planPrice,
    assignedIP, sector, billingDay, lat, lng, status, notes,
    portalPassword,
  } = body;

  if (!name || !address || !phone || !planName || !planSpeed || !planPrice) {
    return NextResponse.json({ error: "Campos requeridos faltantes" }, { status: 400 });
  }

  let passwordHash: string | undefined;
  if (portalPassword) {
    passwordHash = await bcrypt.hash(portalPassword, 10);
  }

  const customer = await prisma.customer.create({
    data: {
      name,
      address,
      phone,
      email: email || undefined,
      planName,
      planSpeed,
      planPrice: parseFloat(planPrice),
      assignedIP: assignedIP || undefined,
      sector: sector || undefined,
      billingDay: parseInt(billingDay) || 1,
      lat: lat ? parseFloat(lat) : undefined,
      lng: lng ? parseFloat(lng) : undefined,
      status: status || "ACTIVE",
      notes: notes || undefined,
      portalPassword: passwordHash,
    },
  });

  return NextResponse.json(customer, { status: 201 });
}
