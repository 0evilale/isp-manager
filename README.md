# ISP Manager

Sistema de gestión para proveedores de internet (ISP).

## Stack
- Next.js 16 (App Router) + TypeScript
- Tailwind CSS
- SQLite + Prisma 7 ORM (with @prisma/adapter-libsql)
- NextAuth.js v4 (dual provider)
- Recharts, react-leaflet

## Credenciales demo

| Rol | Email | Password |
|-----|-------|----------|
| Admin | admin@isp.com | admin123 |
| Cobrador | cobrador@isp.com | cobrador123 |
| Cliente | maria@example.com | cliente123 |

## Comandos

```bash
npm run dev          # Servidor de desarrollo
npm run build        # Build de producción
npx prisma db push   # Crear/actualizar base de datos
npx ts-node --compiler-options '{"module":"CommonJS","esModuleInterop":true}' prisma/seed.ts  # Seed
npx prisma studio    # UI para ver la BD
```

## Estructura de rutas

- `/login` - Login (Personal/Admin o Portal Cliente)
- `/admin/dashboard` - Dashboard con métricas, gráficas, morosos
- `/admin/customers` - Lista de clientes + CRUD
- `/admin/customers/[id]` - Detalle con tabs: Info, Equipos, Pagos
- `/admin/payments` - Historial completo de cobros
- `/admin/workers` - Gestión de cobradores
- `/cobrador/dashboard` - Lista de clientes activos + modal de cobro rápido
- `/cobrador/payments/new` - Registrar cobro por cliente
- `/cliente/dashboard` - Portal del cliente: estado actual + historial
