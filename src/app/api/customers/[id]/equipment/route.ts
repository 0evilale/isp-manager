import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session || (session.user.role !== "ADMIN" && session.user.role !== "COBRADOR")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const equipment = await prisma.equipment.findMany({
    where: { customerId: id },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(equipment);
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: customerId } = await params;
  const body = await request.json();
  const { type, brand, model, serialNumber, macAddress, notes } = body;

  if (!type) {
    return NextResponse.json({ error: "Tipo de equipo requerido" }, { status: 400 });
  }

  const equipment = await prisma.equipment.create({
    data: {
      customerId,
      type,
      brand: brand || null,
      model: model || null,
      serialNumber: serialNumber || null,
      macAddress: macAddress || null,
      notes: notes || null,
    },
  });

  return NextResponse.json(equipment, { status: 201 });
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const equipmentId = searchParams.get("equipmentId");

  if (!equipmentId) {
    return NextResponse.json({ error: "equipmentId requerido" }, { status: 400 });
  }

  await prisma.equipment.delete({ where: { id: equipmentId } });

  return NextResponse.json({ success: true });
}
