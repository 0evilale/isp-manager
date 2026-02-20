import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session || (session.user.role !== "ADMIN" && session.user.role !== "COBRADOR")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  const customer = await prisma.customer.findUnique({
    where: { id },
    include: {
      equipment: { orderBy: { createdAt: "desc" } },
      payments: {
        include: { collectedBy: { select: { name: true } } },
        orderBy: [{ billingYear: "desc" }, { billingMonth: "desc" }],
      },
    },
  });

  if (!customer) {
    return NextResponse.json({ error: "Cliente no encontrado" }, { status: 404 });
  }

  return NextResponse.json(customer);
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json();
  const {
    name, address, phone, email, planName, planSpeed, planPrice,
    assignedIP, sector, billingDay, lat, lng, status, notes,
    portalPassword,
  } = body;

  const updateData: Record<string, unknown> = {
    name, address, phone, planName, planSpeed,
    planPrice: parseFloat(planPrice),
    assignedIP: assignedIP || null,
    sector: sector || null,
    billingDay: parseInt(billingDay) || 1,
    lat: lat ? parseFloat(lat) : null,
    lng: lng ? parseFloat(lng) : null,
    status,
    notes: notes || null,
    email: email || null,
  };

  if (portalPassword) {
    updateData.portalPassword = await bcrypt.hash(portalPassword, 10);
  }

  const customer = await prisma.customer.update({
    where: { id },
    data: updateData,
  });

  return NextResponse.json(customer);
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  await prisma.customer.delete({ where: { id } });

  return NextResponse.json({ success: true });
}
