import Link from "next/link";
import { ADMIN_NAV } from "@/lib/admin-nav";
import { can } from "@/lib/permissions";
import { ROLE_LABEL } from "@/lib/constants";
import type { SessionUser } from "@/lib/auth/session";
import { Logo } from "@/components/site/Logo";
import { AdminIcon } from "@/components/admin/Icon";

export function AdminShell({
  user,
  brandName,
  logoUrl,
  newInquiries,
  children,
}: {
  user: SessionUser;
  brandName: string;
  logoUrl: string | null;
  newInquiries: number;
  children: React.ReactNode;
}) {
  const groups = ADMIN_NAV.map((group) => ({
    ...group,
    items: group.items.filter((item) => can(user.role, item.permission)),
  })).filter((group) => group.items.length);

  return (
    <div className="min-h-screen bg-steel-50 lg:flex">
      <aside className="hidden w-64 shrink-0 flex-col border-e border-steel-800 bg-ink-950 lg:flex">
        <div className="border-b border-white/10 px-4 py-4">
          <Logo brandName={brandName} logoUrl={logoUrl} tone="dark" compact />
          <p className="mt-2 text-2xs text-steel-500">پنل مدیریت</p>
        </div>
        <nav aria-label="منوی مدیریت" className="flex-1 overflow-y-auto px-2 py-4">
          {groups.map((group) => (
            <div key={group.title} className="mb-5">
              <p className="px-3 pb-2 text-[0.6rem] uppercase tracking-wider text-steel-600">{group.title}</p>
              <ul className="space-y-0.5">
                {group.items.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-[0.78rem] text-steel-300 transition-colors hover:bg-white/5 hover:text-white"
                    >
                      <AdminIcon name={item.icon} />
                      <span className="flex-1">{item.label}</span>
                      {item.href === "/admin/inquiries" && newInquiries > 0 ? (
                        <span className="rounded-full bg-ember-600 px-1.5 py-0.5 text-[0.6rem] text-white">
                          {new Intl.NumberFormat("fa-IR").format(newInquiries)}
                        </span>
                      ) : null}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
        <div className="border-t border-white/10 px-4 py-3 text-2xs text-steel-500">
          <Link href="/" target="_blank" className="hover:text-white">
            مشاهدهٔ سایت ↗
          </Link>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 border-b border-steel-200 bg-white/95 backdrop-blur">
          <div className="flex h-14 items-center justify-between gap-3 px-4 sm:px-6">
            <div className="flex items-center gap-3">
              <details className="relative lg:hidden">
                <summary
                  className="flex h-9 w-9 cursor-pointer list-none items-center justify-center rounded-lg border border-steel-300 [&::-webkit-details-marker]:hidden"
                  aria-label="منوی مدیریت"
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" aria-hidden="true">
                    <path d="M4 7h16M4 12h16M4 17h16" strokeWidth="1.8" strokeLinecap="round" />
                  </svg>
                </summary>
                <div className="absolute start-0 top-11 z-50 w-64 rounded-xl border border-steel-200 bg-white p-2 shadow-lift">
                  {groups.map((group) => (
                    <div key={group.title} className="mb-2">
                      <p className="px-2 py-1 text-[0.6rem] text-steel-400">{group.title}</p>
                      {group.items.map((item) => (
                        <Link
                          key={item.href}
                          href={item.href}
                          className="block rounded-lg px-3 py-2 text-xs text-steel-700 hover:bg-steel-50"
                        >
                          {item.label}
                        </Link>
                      ))}
                    </div>
                  ))}
                </div>
              </details>
              <div>
                <p className="text-xs font-medium text-ink-950">{user.name}</p>
                <p className="text-2xs text-steel-500">{ROLE_LABEL[user.role]}</p>
              </div>
            </div>
            <form action="/admin/logout" method="post">
              <button
                type="submit"
                className="rounded-lg border border-steel-300 px-3 py-1.5 text-2xs text-steel-600 hover:border-ink-700 hover:text-ink-900"
              >
                خروج
              </button>
            </form>
          </div>
        </header>
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
