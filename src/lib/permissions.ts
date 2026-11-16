import type { Role } from "@prisma/client";

export const PERMISSIONS = [
  "dashboard.view",
  "products.manage",
  "categories.manage",
  "prices.manage",
  "media.manage",
  "inquiries.view",
  "inquiries.manage",
  "customers.view",
  "content.manage",
  "landing.manage",
  "homepage.manage",
  "navigation.manage",
  "seo.manage",
  "redirects.manage",
  "settings.manage",
  "users.manage",
  "audit.view",
  "system.view",
] as const;

export type Permission = (typeof PERMISSIONS)[number];

const ALL: Permission[] = [...PERMISSIONS];

export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  SUPER_ADMIN: ALL,
  // مدیر: همهٔ دسترسی‌ها به‌جز مدیریت کاربران (فقط مدیر ارشد)
  ADMIN: ALL.filter((p) => p !== "users.manage"),
  SALES_MANAGER: [
    "dashboard.view",
    "inquiries.view",
    "inquiries.manage",
    "customers.view",
    "prices.manage",
    "products.manage",
    "categories.manage",
    "audit.view",
    "media.manage",
  ],
  SALES_OPERATOR: ["dashboard.view", "inquiries.view", "inquiries.manage", "customers.view"],
  CONTENT_EDITOR: [
    "dashboard.view",
    "content.manage",
    "landing.manage",
    "homepage.manage",
    "navigation.manage",
    "seo.manage",
    "media.manage",
  ],
};

export function can(role: Role | undefined | null, permission: Permission): boolean {
  if (!role) return false;
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

export function canAny(role: Role | undefined | null, permissions: Permission[]): boolean {
  return permissions.some((p) => can(role, p));
}

export function assertPermission(role: Role | undefined | null, permission: Permission): void {
  if (!can(role, permission)) {
    throw new Error("FORBIDDEN");
  }
}
