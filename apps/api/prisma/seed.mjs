import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const permissions = [
  ['profile.read', 'profile', 'read'],
  ['profile.update', 'profile', 'update'],
  ['session.manage', 'session', 'manage'],
  ['vendor.profile.read', 'vendor', 'read'],
  ['vendor.users.manage', 'vendor', 'manage'],
  ['admin.users.read', 'admin', 'read'],
  ['admin.users.manage', 'admin', 'manage'],
  ['admin.roles.manage', 'admin', 'manage'],
  ['admin.sessions.revoke', 'admin', 'manage'],
  ['admin.audit.read', 'admin', 'read'],
  ['admin.vendors.approve', 'admin', 'approve'],
  ['operations.warehouse.manage', 'operations', 'manage'],
  ['operations.delivery.manage', 'operations', 'manage'],
  ['finance.manage', 'finance', 'manage']
];

const roles = [
  {
    code: 'CUSTOMER',
    name: 'Customer',
    scope: 'GLOBAL',
    mfaPolicy: 'OPTIONAL',
    permissions: ['profile.read', 'profile.update', 'session.manage']
  },
  {
    code: 'VENDOR_OWNER',
    name: 'Vendor Owner',
    scope: 'VENDOR',
    mfaPolicy: 'REQUIRED',
    permissions: ['profile.read', 'profile.update', 'session.manage', 'vendor.profile.read', 'vendor.users.manage']
  },
  {
    code: 'VENDOR_STAFF',
    name: 'Vendor Staff',
    scope: 'VENDOR',
    mfaPolicy: 'REQUIRED',
    permissions: ['profile.read', 'profile.update', 'session.manage', 'vendor.profile.read']
  },
  {
    code: 'MARKETPLACE_ADMIN',
    name: 'Marketplace Administrator',
    scope: 'GLOBAL',
    mfaPolicy: 'REQUIRED',
    permissions: [
      'profile.read',
      'profile.update',
      'session.manage',
      'admin.users.read',
      'admin.users.manage',
      'admin.roles.manage',
      'admin.sessions.revoke',
      'admin.audit.read',
      'admin.vendors.approve'
    ]
  },
  {
    code: 'SUPPORT_AGENT',
    name: 'Support Agent',
    scope: 'GLOBAL',
    mfaPolicy: 'REQUIRED',
    permissions: ['profile.read', 'profile.update', 'session.manage', 'admin.users.read', 'admin.sessions.revoke']
  },
  {
    code: 'WAREHOUSE_OPERATOR',
    name: 'Warehouse Operator',
    scope: 'GLOBAL',
    mfaPolicy: 'REQUIRED',
    permissions: ['profile.read', 'profile.update', 'session.manage', 'operations.warehouse.manage']
  },
  {
    code: 'DELIVERY_OPERATOR',
    name: 'Delivery Operator',
    scope: 'GLOBAL',
    mfaPolicy: 'CONFIGURABLE',
    permissions: ['profile.read', 'profile.update', 'session.manage', 'operations.delivery.manage']
  },
  {
    code: 'FINANCE_OPERATOR',
    name: 'Finance Operator',
    scope: 'GLOBAL',
    mfaPolicy: 'REQUIRED',
    permissions: ['profile.read', 'profile.update', 'session.manage', 'finance.manage']
  },
  {
    code: 'SUPER_ADMIN',
    name: 'Super Administrator',
    scope: 'GLOBAL',
    mfaPolicy: 'REQUIRED',
    permissions: permissions.map(([code]) => code)
  }
];

async function main() {
  for (const [code, resource, action] of permissions) {
    await prisma.permission.upsert({
      where: { code },
      create: { code, resource, action },
      update: { resource, action }
    });
  }

  for (const role of roles) {
    const record = await prisma.role.upsert({
      where: { code: role.code },
      create: {
        code: role.code,
        name: role.name,
        scope: role.scope,
        mfaPolicy: role.mfaPolicy,
        status: 'ACTIVE'
      },
      update: {
        name: role.name,
        scope: role.scope,
        mfaPolicy: role.mfaPolicy,
        status: 'ACTIVE'
      }
    });

    await prisma.rolePermission.deleteMany({ where: { roleId: record.id } });
    const permissionRecords = await prisma.permission.findMany({
      where: { code: { in: role.permissions } },
      select: { id: true }
    });
    await prisma.rolePermission.createMany({
      data: permissionRecords.map((permission) => ({ roleId: record.id, permissionId: permission.id })),
      skipDuplicates: true
    });
  }
}

main()
  .catch(() => process.exit(1))
  .finally(async () => {
    await prisma.$disconnect();
  });
