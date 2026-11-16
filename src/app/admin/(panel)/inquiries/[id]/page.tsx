import Link from "next/link";
import { notFound } from "next/navigation";
import type { InquiryStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth/session";
import { AdminPageHeader, Card, Select, Textarea, Checkbox } from "@/components/admin/form";
import { Flash, SubmitButton } from "@/components/admin/ui";
import { updateInquiryAction, addInquiryNoteAction } from "@/app/actions/admin";
import {
  CONTACT_METHOD_LABEL,
  INQUIRY_STATUS_LABEL,
  INQUIRY_STATUS_STYLE,
  INQUIRY_TYPE_LABEL,
  ROLE_LABEL,
} from "@/lib/constants";
import { formatJalali, formatNumber, relativeTimeFa } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function InquiryDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ success?: string; error?: string }>;
}) {
  await requirePermission("inquiries.view");
  const { id } = await params;
  const flash = await searchParams;

  const inquiry = await prisma.inquiry.findUnique({
    where: { id },
    include: {
      product: { select: { name: true, slug: true } },
      variant: { select: { id: true, sku: true, displayTitle: true } },
      category: { select: { name: true, slug: true } },
      customer: { select: { id: true, phone: true, inquiryCount: true } },
      assignedTo: { select: { name: true } },
      events: { orderBy: { createdAt: "desc" }, include: { user: { select: { name: true } } } },
    },
  });
  if (!inquiry) notFound();

  const history = await prisma.inquiry.findMany({
    where: { phone: inquiry.phone, id: { not: inquiry.id } },
    orderBy: { createdAt: "desc" },
    take: 5,
    select: { id: true, trackingCode: true, type: true, status: true, createdAt: true },
  });

  const specsSnapshot =
    inquiry.specsSnapshot && typeof inquiry.specsSnapshot === "object"
      ? (inquiry.specsSnapshot as Record<string, unknown>)
      : null;
  const priceSnapshot =
    inquiry.priceSnapshot && typeof inquiry.priceSnapshot === "object"
      ? (inquiry.priceSnapshot as Record<string, unknown>)
      : null;

  const rows: { label: string; value: string | null }[] = [
    { label: "نام", value: inquiry.name },
    { label: "تلفن", value: inquiry.phone },
    { label: "شرکت", value: inquiry.company },
    { label: "ایمیل", value: inquiry.email },
    { label: "شهر تحویل", value: inquiry.city },
    { label: "گروه محصول", value: inquiry.category?.name ?? null },
    { label: "محصول", value: inquiry.product?.name ?? inquiry.productNameText },
    { label: "تنوع انتخاب‌شده", value: inquiry.variant ? `${inquiry.variant.displayTitle} (${inquiry.variant.sku})` : null },
    { label: "مشخصات درخواستی", value: inquiry.specsText },
    { label: "مقدار", value: inquiry.quantity ? `${formatNumber(inquiry.quantity)} ${inquiry.unit ?? ""}` : null },
    { label: "روش ارتباط ترجیحی", value: CONTACT_METHOD_LABEL[inquiry.preferredContact] },
    { label: "مسیر ثبت درخواست", value: inquiry.sourcePath },
    { label: "تاریخ ثبت", value: formatJalali(inquiry.createdAt, true) },
    { label: "آخرین تغییر", value: formatJalali(inquiry.updatedAt, true) },
    { label: "مسئول پیگیری", value: inquiry.assignedTo?.name ?? null },
  ];

  return (
    <>
      <AdminPageHeader
        breadcrumb={{ label: "بازگشت به فهرست استعلام‌ها", href: "/admin/inquiries" }}
        title={`${INQUIRY_TYPE_LABEL[inquiry.type]} — ${inquiry.trackingCode}`}
        description={`${inquiry.name} · ${inquiry.phone} · ${relativeTimeFa(inquiry.createdAt)}`}
        action={
          <>
            <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-2xs ring-1 ring-inset ${INQUIRY_STATUS_STYLE[inquiry.status]}`}>
              {INQUIRY_STATUS_LABEL[inquiry.status]}
            </span>
            <a href={`tel:${inquiry.phone}`} className="rounded-lg border border-steel-300 px-3 py-1.5 text-2xs">
              تماس
            </a>
            {inquiry.phone ? (
              <a
                href={`https://wa.me/98${inquiry.phone.replace(/^0/, "")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg border border-steel-300 px-3 py-1.5 text-2xs"
              >
                واتس‌اپ
              </a>
            ) : null}
          </>
        }
      />
      <Flash success={flash.success} error={flash.error} />

      <div className="grid gap-4 xl:grid-cols-3">
        <div className="space-y-4 xl:col-span-2">
          <Card title="اطلاعات درخواست">
            <dl className="grid gap-3 sm:grid-cols-2">
              {rows.map((row) => (
                <div key={row.label} className="rounded-lg bg-steel-50/70 px-3 py-2">
                  <dt className="text-[0.65rem] text-steel-500">{row.label}</dt>
                  <dd className="mt-0.5 break-words text-xs text-ink-900" dir={row.label === "تلفن" || row.label === "ایمیل" ? "ltr" : undefined}>
                    {row.value ?? "—"}
                  </dd>
                </div>
              ))}
            </dl>
            {inquiry.description ? (
              <div className="mt-3 rounded-lg border border-steel-200 p-3">
                <p className="text-[0.65rem] text-steel-500">توضیحات مشتری</p>
                <p className="mt-1 whitespace-pre-line text-xs leading-6 text-ink-900">{inquiry.description}</p>
              </div>
            ) : null}
            {inquiry.attachmentPath ? (
              <a
                href={`/admin/inquiries/${inquiry.id}/attachment`}
                className="mt-3 inline-flex rounded-lg border border-steel-300 px-3 py-1.5 text-2xs text-ink-800 hover:border-ink-700"
              >
                دانلود پیوست: {inquiry.attachmentName ?? "فایل"}
              </a>
            ) : null}
            {inquiry.product ? (
              <Link href={`/products/${inquiry.product.slug}`} target="_blank" className="mt-3 inline-block text-2xs text-ember-700 hover:underline">
                مشاهدهٔ صفحهٔ محصول ↗
              </Link>
            ) : null}
          </Card>

          {specsSnapshot || priceSnapshot ? (
            <Card
              title="اسنپ‌شات فنی و قیمتی لحظهٔ ثبت"
              description="اطلاعات ثبت‌شده در لحظهٔ ارسال فرم توسط مشتری (برای جلوگیری از تغییر سوابق در ویرایش‌های بعدی)"
            >
              <div className="grid gap-3 sm:grid-cols-2">
                {specsSnapshot ? (
                  <div className="rounded-xl border border-steel-200 bg-steel-50/60 p-3 text-2xs">
                    <p className="font-semibold text-ink-900">مشخصات فنی ثبت‌شده</p>
                    <dl className="mt-2 space-y-1 text-steel-700">
                      {specsSnapshot.variantTitle ? (
                        <div>
                          <dt className="inline text-steel-500">تنوع: </dt>
                          <dd className="inline font-medium">{String(specsSnapshot.variantTitle)}</dd>
                        </div>
                      ) : null}
                      {specsSnapshot.variantSku ? (
                        <div>
                          <dt className="inline text-steel-500">SKU: </dt>
                          <dd className="inline font-mono" dir="ltr">
                            {String(specsSnapshot.variantSku)}
                          </dd>
                        </div>
                      ) : null}
                      {specsSnapshot.dimensions ? (
                        <div>
                          <dt className="inline text-steel-500">ابعاد: </dt>
                          <dd className="inline">{String(specsSnapshot.dimensions)}</dd>
                        </div>
                      ) : null}
                      {specsSnapshot.standard ? (
                        <div>
                          <dt className="inline text-steel-500">استاندارد: </dt>
                          <dd className="inline">{String(specsSnapshot.standard)}</dd>
                        </div>
                      ) : null}
                      {specsSnapshot.manufacturer ? (
                        <div>
                          <dt className="inline text-steel-500">کارخانه: </dt>
                          <dd className="inline">{String(specsSnapshot.manufacturer)}</dd>
                        </div>
                      ) : null}
                    </dl>
                  </div>
                ) : null}
                {priceSnapshot ? (
                  <div className="rounded-xl border border-steel-200 bg-steel-50/60 p-3 text-2xs">
                    <p className="font-semibold text-ink-900">وضعیت قیمت هنگام ثبت</p>
                    <dl className="mt-2 space-y-1 text-steel-700">
                      <div>
                        <dt className="inline text-steel-500">نمایش در سایت: </dt>
                        <dd className="inline font-medium">{String(priceSnapshot.displayText ?? "—")}</dd>
                      </div>
                      <div>
                        <dt className="inline text-steel-500">حالت مؤثر: </dt>
                        <dd className="inline">{String(priceSnapshot.effectiveKind ?? "—")}</dd>
                      </div>
                      <div>
                        <dt className="inline text-steel-500">منقضی‌شده در لحظه ثبت: </dt>
                        <dd className="inline">{priceSnapshot.isExpired ? "بله" : "خیر"}</dd>
                      </div>
                      {priceSnapshot.rawSource ? (
                        <div>
                          <dt className="inline text-steel-500">منبع قیمت: </dt>
                          <dd className="inline">{String(priceSnapshot.rawSource)}</dd>
                        </div>
                      ) : null}
                    </dl>
                  </div>
                ) : null}
              </div>
            </Card>
          ) : null}

          <Card title="تغییر وضعیت و یادداشت داخلی" description="وضعیت و یادداشت‌ها در تاریخچهٔ درخواست ثبت می‌شود.">
            <form action={updateInquiryAction} className="space-y-3">
              <input type="hidden" name="id" value={inquiry.id} />
              <Select
                label="وضعیت"
                name="status"
                defaultValue={inquiry.status}
                options={(Object.keys(INQUIRY_STATUS_LABEL) as InquiryStatus[]).map((status) => ({
                  value: status,
                  label: INQUIRY_STATUS_LABEL[status],
                }))}
              />
              <Textarea
                label="یادداشت مدیر"
                name="adminNote"
                defaultValue={inquiry.adminNote}
                rows={3}
                hint="این متن برای مشتری ارسال نمی‌شود."
              />
              <Checkbox label="این درخواست به من اختصاص یابد" name="assignToMe" defaultChecked={false} />
              <SubmitButton>ذخیرهٔ وضعیت</SubmitButton>
            </form>
          </Card>

          <Card title="افزودن یادداشت به تاریخچه">
            <form action={addInquiryNoteAction} className="space-y-3">
              <input type="hidden" name="id" value={inquiry.id} />
              <Textarea label="یادداشت" name="note" rows={2} required />
              <SubmitButton variant="outline">ثبت یادداشت</SubmitButton>
            </form>
          </Card>
        </div>

        <div className="space-y-4">
          <Card title="تاریخچهٔ وضعیت">
            {inquiry.events.length ? (
              <ol className="space-y-3">
                {inquiry.events.map((event) => (
                  <li key={event.id} className="border-s-2 border-steel-200 ps-3">
                    <p className="text-2xs text-ink-900">
                      {event.status ? INQUIRY_STATUS_LABEL[event.status] : "یادداشت"}
                      {event.user ? <span className="text-steel-400"> — {event.user.name}</span> : null}
                    </p>
                    {event.note ? <p className="mt-0.5 text-[0.65rem] leading-5 text-steel-600">{event.note}</p> : null}
                    <p className="mt-0.5 text-[0.6rem] text-steel-400">{formatJalali(event.createdAt, true)}</p>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-2xs text-steel-500">رخدادی ثبت نشده است.</p>
            )}
          </Card>

          <Card title="سابقهٔ مشتری">
            <p className="text-2xs text-steel-500">
              {inquiry.customer
                ? `${formatNumber(inquiry.customer.inquiryCount)} درخواست ثبت‌شده با این شماره`
                : "مشتری ثبت نشده است."}
            </p>
            {history.length ? (
              <ul className="mt-2 space-y-1.5">
                {history.map((item) => (
                  <li key={item.id}>
                    <Link href={`/admin/inquiries/${item.id}`} className="flex items-center justify-between gap-2 text-2xs text-steel-600 hover:text-ember-700">
                      <span className="font-mono" dir="ltr">
                        {item.trackingCode}
                      </span>
                      <span>{INQUIRY_STATUS_LABEL[item.status]}</span>
                      <span className="text-steel-400">{formatJalali(item.createdAt)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-2xs text-steel-400">درخواست دیگری از این شماره ثبت نشده است.</p>
            )}
            <Link href={`/admin/customers?q=${encodeURIComponent(inquiry.phone)}`} className="mt-3 inline-block text-2xs text-ember-700 hover:underline">
              مشاهدهٔ پروندهٔ مشتری
            </Link>
          </Card>

          <Card title="اطلاعات فنی ثبت">
            <dl className="space-y-2 text-2xs">
              <div className="flex justify-between gap-2">
                <dt className="text-steel-500">شناسه</dt>
                <dd className="font-mono text-steel-700" dir="ltr">
                  {inquiry.id}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-steel-500">هش IP</dt>
                <dd className="font-mono text-steel-700" dir="ltr">
                  {inquiry.ipHash ? `${inquiry.ipHash.slice(0, 12)}…` : "—"}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-steel-500">مرورگر</dt>
                <dd className="max-w-[10rem] truncate text-steel-700" dir="ltr">
                  {inquiry.userAgent ?? "—"}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-steel-500">نقش‌های مجاز پیگیری</dt>
                <dd className="text-steel-700">{ROLE_LABEL.SALES_OPERATOR} و بالاتر</dd>
              </div>
            </dl>
          </Card>
        </div>
      </div>
    </>
  );
}
