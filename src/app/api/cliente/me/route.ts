import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "CLIENTE") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const customer = await prisma.customer.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      name: true,
      email: true,
      address: true,
      phone: true,
      planName: true,
      planSpeed: true,
      planPrice: true,
      assignedIP: true,
      billingDay: true,
      status: true,
      joinedAt: true,
      equipment: {
        select: { id: true, type: true, brand: true, model: true, serialNumber: true, macAddress: true },
        orderBy: { createdAt: "desc" },
      },
      payments: {
        select: { id: true, billingMonth: true, billingYear: true, amount: true, paidAt: true },
        orderBy: [{ billingYear: "desc" }, { billingMonth: "desc" }],
        take: 24,
      },
    },
  });

  if (!customer) {
    return NextResponse.json({ error: "Cliente no encontrado" }, { status: 404 });
  }

  return NextResponse.json(customer);
}
