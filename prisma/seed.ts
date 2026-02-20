import { PrismaClient } from "@prisma/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import bcrypt from "bcryptjs";
import * as dotenv from "dotenv";

dotenv.config();

const dbUrl = process.env.DATABASE_URL ?? "file:./prisma/dev.db";
const adapter = new PrismaLibSql({ url: dbUrl });
const prisma = new PrismaClient({ adapter } as ConstructorParameters<typeof PrismaClient>[0]);

async function main() {
  console.log("🌱 Starting seed...");

  // --- Users ---
  const adminHash = await bcrypt.hash("admin123", 10);
  const cobradorHash = await bcrypt.hash("cobrador123", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@isp.com" },
    update: {},
    create: {
      name: "Administrador",
      email: "admin@isp.com",
      passwordHash: adminHash,
      role: "ADMIN",
      isActive: true,
    },
  });

  const cobrador = await prisma.user.upsert({
    where: { email: "cobrador@isp.com" },
    update: {},
    create: {
      name: "Juan Cobrador",
      email: "cobrador@isp.com",
      passwordHash: cobradorHash,
      role: "COBRADOR",
      isActive: true,
    },
  });

  console.log("✅ Users created");

  // --- Customers ---
  const clienteHash = await bcrypt.hash("cliente123", 10);

  const maria = await prisma.customer.upsert({
    where: { email: "maria@example.com" },
    update: {},
    create: {
      name: "María García López",
      address: "Calle 23 #145, Col. Centro",
      phone: "9991234567",
      email: "maria@example.com",
      planName: "Estándar",
      planSpeed: "10 Mbps",
      planPrice: 350,
      assignedIP: "192.168.1.101",
      sector: "Centro",
      billingDay: 1,
      lat: 20.9674,
      lng: -89.5926,
      status: "ACTIVE",
      portalPassword: clienteHash,
    },
  });

  const carlos = await prisma.customer.upsert({
    where: { email: "carlos@example.com" },
    update: {},
    create: {
      name: "Carlos Mendoza",
      address: "Av. Reforma #78, Col. Norte",
      phone: "9997654321",
      email: "carlos@example.com",
      planName: "Básico",
      planSpeed: "5 Mbps",
      planPrice: 200,
      assignedIP: "192.168.1.102",
      sector: "Norte",
      billingDay: 15,
      lat: 20.98,
      lng: -89.61,
      status: "ACTIVE",
    },
  });

  const ana = await prisma.customer.upsert({
    where: { email: "ana@example.com" },
    update: {},
    create: {
      name: "Ana Pérez Ruiz",
      address: "Calle 45 #200, Col. Sur",
      phone: "9998765432",
      email: "ana@example.com",
      planName: "Premium",
      planSpeed: "25 Mbps",
      planPrice: 600,
      assignedIP: "192.168.1.103",
      sector: "Sur",
      billingDay: 5,
      lat: 20.95,
      lng: -89.58,
      status: "ACTIVE",
    },
  });

  const pedro = await prisma.customer.upsert({
    where: { email: "pedro@example.com" },
    update: {},
    create: {
      name: "Pedro Ramírez",
      address: "Calle 10 #55, Col. Oriente",
      phone: "9993456789",
      email: "pedro@example.com",
      planName: "Estándar",
      planSpeed: "10 Mbps",
      planPrice: 350,
      assignedIP: "192.168.1.104",
      sector: "Oriente",
      billingDay: 20,
      status: "ACTIVE",
    },
  });

  const rosa = await prisma.customer.upsert({
    where: { email: "rosa@example.com" },
    update: {},
    create: {
      name: "Rosa Hernández",
      address: "Av. Principal #310",
      phone: "9994567890",
      email: "rosa@example.com",
      planName: "Básico",
      planSpeed: "5 Mbps",
      planPrice: 200,
      sector: "Centro",
      billingDay: 10,
      status: "SUSPENDED",
    },
  });

  const jorge = await prisma.customer.upsert({
    where: { email: "jorge@example.com" },
    update: {},
    create: {
      name: "Jorge Castillo",
      address: "Calle 60 #120, Col. Norte",
      phone: "9995678901",
      email: "jorge@example.com",
      planName: "Premium",
      planSpeed: "25 Mbps",
      planPrice: 600,
      assignedIP: "192.168.1.106",
      sector: "Norte",
      billingDay: 1,
      status: "ACTIVE",
    },
  });

  console.log("✅ Customers created");

  // --- Equipment ---
  // Delete existing equipment for these customers to avoid duplicates
  await prisma.equipment.deleteMany({
    where: { customerId: { in: [maria.id, carlos.id, ana.id, jorge.id] } },
  });

  await prisma.equipment.createMany({
    data: [
      { customerId: maria.id, type: "ROUTER", brand: "Mikrotik", model: "hAP ac²", serialNumber: "SN-001", macAddress: "AA:BB:CC:DD:EE:01" },
      { customerId: maria.id, type: "ANTENNA", brand: "Ubiquiti", model: "NanoStation M2", serialNumber: "SN-002", macAddress: "AA:BB:CC:DD:EE:02" },
      { customerId: carlos.id, type: "ROUTER", brand: "TP-Link", model: "Archer C6", serialNumber: "SN-003" },
      { customerId: ana.id, type: "ROUTER", brand: "Mikrotik", model: "hEX S", serialNumber: "SN-004" },
      { customerId: ana.id, type: "ANTENNA", brand: "Ubiquiti", model: "LiteBeam AC", serialNumber: "SN-005" },
      { customerId: jorge.id, type: "ROUTER", brand: "Mikrotik", model: "RB450G", serialNumber: "SN-006" },
    ],
  });

  console.log("✅ Equipment created");

  // --- Payments ---
  const now = new Date();
  const getMonth = (offset: number): { month: number; year: number } => {
    const d = new Date(now.getFullYear(), now.getMonth() - offset, 1);
    return { month: d.getMonth() + 1, year: d.getFullYear() };
  };

  // María - paid for last 3 months
  for (let i = 1; i <= 3; i++) {
    const { month, year } = getMonth(i);
    const payId = `pay-maria-${month}-${year}`;
    await prisma.payment.upsert({
      where: { id: payId },
      update: {},
      create: {
        id: payId,
        customerId: maria.id,
        collectedById: cobrador.id,
        amount: 350,
        billingMonth: month,
        billingYear: year,
        notes: "Pago en efectivo",
      },
    });
  }

  // Ana - paid for months 2 and 3 ago (overdue for current)
  for (const i of [2, 3]) {
    const { month, year } = getMonth(i);
    const payId = `pay-ana-${month}-${year}`;
    await prisma.payment.upsert({
      where: { id: payId },
      update: {},
      create: {
        id: payId,
        customerId: ana.id,
        collectedById: admin.id,
        amount: 600,
        billingMonth: month,
        billingYear: year,
      },
    });
  }

  // Pedro - last payment 3 months ago (overdue for 3)
  const pedroLastPay = getMonth(3);
  const pedroPayId = `pay-pedro-${pedroLastPay.month}-${pedroLastPay.year}`;
  await prisma.payment.upsert({
    where: { id: pedroPayId },
    update: {},
    create: {
      id: pedroPayId,
      customerId: pedro.id,
      collectedById: cobrador.id,
      amount: 350,
      billingMonth: pedroLastPay.month,
      billingYear: pedroLastPay.year,
    },
  });

  // Carlos - paid for last month only (current overdue)
  const carlosLastPay = getMonth(1);
  const carlosPayId = `pay-carlos-${carlosLastPay.month}-${carlosLastPay.year}`;
  await prisma.payment.upsert({
    where: { id: carlosPayId },
    update: {},
    create: {
      id: carlosPayId,
      customerId: carlos.id,
      collectedById: cobrador.id,
      amount: 200,
      billingMonth: carlosLastPay.month,
      billingYear: carlosLastPay.year,
    },
  });

  // Jorge - paid for current month (up to date)
  const jorgeCurrent = getMonth(0);
  const jorgePayId = `pay-jorge-${jorgeCurrent.month}-${jorgeCurrent.year}`;
  await prisma.payment.upsert({
    where: { id: jorgePayId },
    update: {},
    create: {
      id: jorgePayId,
      customerId: jorge.id,
      collectedById: admin.id,
      amount: 600,
      billingMonth: jorgeCurrent.month,
      billingYear: jorgeCurrent.year,
    },
  });

  console.log("✅ Payments created");
  console.log("\n🎉 Seed complete!\n");
  console.log("Credenciales de acceso:");
  console.log("  Admin:     admin@isp.com / admin123");
  console.log("  Cobrador:  cobrador@isp.com / cobrador123");
  console.log("  Cliente:   maria@example.com / cliente123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
