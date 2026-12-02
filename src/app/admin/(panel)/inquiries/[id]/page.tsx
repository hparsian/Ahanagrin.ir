import Link from "next/link";
import { notFound } from "next/navigation";
import type { InquiryStatus } from "@prisma/client";
import { Check, Download, ExternalLink, MessageCircle, Phone } from "lucide-react";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth/session";
import { AdminPageHeader, Card, Select, Textarea, Checkbox } from "@/components/admin/form";
import { CopyTextButton, Flash, SubmitButton } from "@/components/admin/ui";
import { updateInquiryAction, addInquiryNoteAction } from "@/app/actions/admin";
import {
  CONTACT_METHOD_LABEL,
  INQUIRY_STATUS_LABEL,
  INQUIRY_TYPE_LABEL,
  ROLE_LABEL,
} from "@/lib/constants";
import { formatJalali, formatNumber, relativeTimeFa } from "@/lib/format";

export const dynamic = "force-dynamic";

const WORKFLOW_STEPS: InquiryStatus[] = ["NEW", "IN_PROGRESS", "WAITING_CUSTOMER", "QUOTED", "CLOSED"];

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

  const activeStepIndex = WORKFLOW_STEPS.indexOf(inquiry.status);

  const rows: { label: string; value: string | null; dir?: "ltr" | "rtl" }[] = [
    { label: "نام", value: inquiry.name },
    { label: "تلفن", value: inquiry.phone, dir: "ltr" },
    { label: "شرکت", value: inquiry.company },
    { label: "ایمیل", value: inquiry.email, dir: "ltr" },
    { label: "شهر تحویل", value: inquiry.city },
    { label: "گروه محصول", value: inquiry.category?.name ?? null },
    { label: "محصول", value: inquiry.product?.name ?? inquiry.productNameText },
    {
      label: "تنوع انتخاب‌شده",
      value: inquiry.variant ? `${inquiry.variant.displayTitle} (${inquiry.variant.sku})` : null,
    },
    { label: "مشخصات درخواستی", value: inquiry.specsText },
    { label: "مقدار", value: inquiry.quantity ? `${formatNumber(inquiry.quantity)} ${inquiry.unit ?? ""}` : null },
    { label: "روش ارتباط ترجیحی", value: CONTACT_METHOD_LABEL[inquiry.preferredContact] },
    { label: "مسیر ثبت درخواست", value: inquiry.sourcePath, dir: "ltr" },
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
            <CopyTextButton value={inquiry.trackingCode} label="کپی کد" />
            <a
              href={`tel:${inquiry.phone}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#CFD2C8] bg-white px-3 py-1.5 text-2xs font-medium text-[#111412] hover:border-[#24382F]"
            >
              <Phone className="h-3.5 w-3.5 text-[#24382F]" aria-hidden="true" />
              <span>تماس</span>
            </a>
            {inquiry.phone ? (
              <a
                href={`https://wa.me/98${inquiry.phone.replace(/^0/, "")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#24382F] px-3 py-1.5 text-2xs font-medium text-[#F0F0E9] hover:bg-[#111412]"
              >
                <MessageCircle className="h-3.5 w-3.5 text-[#9BBE72]" aria-hidden="true" />
                <span>واتس‌اپ</span>
              </a>
            ) : null}
          </>
        }
      />
      <Flash success={flash.success} error={flash.error} />

      <div className="mb-4 rounded-xl border border-[#CFD2C8] bg-white p-4">
        <div className="mb-2 flex items-center justify-between text-2xs">
          <span className="font-semibold text-[#111412]">مرحلهٔ فعلی: {INQUIRY_STATUS_LABEL[inquiry.status]}</span>
          {inquiry.assignedTo ? (
            <span className="text-[#545A56]">مسئول: {inquiry.assignedTo.name}</span>
          ) : (
            <span className="text-amber-700">بدون مسئول اختصاص‌یافته</span>
          )}
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
          {WORKFLOW_STEPS.map((step, index) => {
            const reached = activeStepIndex >= index;
            const isCurrent = inquiry.status === step;
            return (
              <div
                key={step}
                className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 text-[0.7rem] ${
                  isCurrent
                    ? "border-[#24382F] bg-[#24382F] font-semibold text-[#F0F0E9]"
                    : reached
                      ? "border-emerald-300 bg-emerald-50/70 font-medium text-emerald-900"
                      : "border-[#E7E8E1] bg-[#F0F0E9]/45 text-[#545A56]"
                }`}
              >
                <span
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded text-[0.6rem] tabular-nums ${
                    isCurrent
                      ? "bg-[#9BBE72] font-bold text-[#111412]"
                      : reached
                        ? "bg-emerald-600 text-white"
                        : "bg-[#CFD2C8]/60 text-[#343B36]"
                  }`}
                >
                  {reached && !isCurrent ? <Check className="h-3 w-3" aria-hidden="true" /> : formatNumber(index + 1)}
                </span>
                <span className="truncate">{INQUIRY_STATUS_LABEL[step]}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <div className="space-y-4 xl:col-span-2">
          <Card title="اطلاعات درخواست">
            <dl className="grid gap-3 sm:grid-cols-2">
              {rows.map((row) => (
                <div key={row.label} className="rounded-lg border border-[#E7E8E1] bg-[#F0F0E9]/40 px-3 py-2">
                  <dt className="text-[0.68rem] text-[#545A56]">{row.label}</dt>
                  <dd
                    className="mt-0.5 break-words text-xs font-medium text-[#111412]"
                    dir={row.dir}
                  >
                    {row.value ?? "—"}
                  </dd>
                </div>
              ))}
            </dl>
            {inquiry.description ? (
              <div className="mt-3 rounded-lg border border-[#CFD2C8] bg-white p-3">
                <p className="text-[0.68rem] font-medium text-[#545A56]">توضیحات مشتری</p>
                <p className="mt-1 whitespace-pre-line text-xs leading-6 text-[#111412]">{inquiry.description}</p>
              </div>
            ) : null}
            <div className="mt-3 flex flex-wrap items-center gap-3">
              {inquiry.attachmentPath ? (
                <a
                  href={`/admin/inquiries/${inquiry.id}/attachment`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#CFD2C8] bg-white px-3 py-1.5 text-2xs font-medium text-[#111412] hover:border-[#24382F]"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>دانلود پیوست: {inquiry.attachmentName ?? "فایل"}</span>
                </a>
              ) : null}
              {inquiry.product ? (
                <Link
                  href={`/products/${inquiry.product.slug}`}
                  target="_blank"
                  className="inline-flex items-center gap-1 text-2xs font-medium text-[#24382F] hover:underline"
                >
                  <span>مشاهدهٔ صفحهٔ محصول</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              ) : null}
            </div>
          </Card>

          {specsSnapshot || priceSnapshot ? (
            <Card
              title="اسنپ‌شات فنی و قیمتی لحظهٔ ثبت"
              description="اطلاعات ثبت‌شده در لحظهٔ ارسال فرم توسط مشتری"
            >
              <div className="grid gap-3 sm:grid-cols-2">
                {specsSnapshot ? (
                  <div className="rounded-lg border border-[#CFD2C8] bg-[#F0F0E9]/45 p-3 text-2xs">
                    <p className="font-semibold text-[#111412]">مشخصات فنی ثبت‌شده</p>
                    <dl className="mt-2 space-y-1 text-[#343B36]">
                      {specsSnapshot.variantTitle ? (
                        <div>
                          <dt className="inline text-[#545A56]">تنوع: </dt>
                          <dd className="inline font-medium">{String(specsSnapshot.variantTitle)}</dd>
                        </div>
                      ) : null}
                      {specsSnapshot.variantSku ? (
                        <div>
                          <dt className="inline text-[#545A56]">SKU: </dt>
                          <dd className="inline font-mono" dir="ltr">
                            {String(specsSnapshot.variantSku)}
                          </dd>
                        </div>
                      ) : null}
                      {specsSnapshot.dimensions ? (
                        <div>
                          <dt className="inline text-[#545A56]">ابعاد: </dt>
                          <dd className="inline">{String(specsSnapshot.dimensions)}</dd>
                        </div>
                      ) : null}
                      {specsSnapshot.standard ? (
                        <div>
                          <dt className="inline text-[#545A56]">استاندارد: </dt>
                          <dd className="inline">{String(specsSnapshot.standard)}</dd>
                        </div>
                      ) : null}
                      {specsSnapshot.manufacturer ? (
                        <div>
                          <dt className="inline text-[#545A56]">کارخانه: </dt>
                          <dd className="inline">{String(specsSnapshot.manufacturer)}</dd>
                        </div>
                      ) : null}
                    </dl>
                  </div>
                ) : null}
                {priceSnapshot ? (
                  <div className="rounded-lg border border-[#CFD2C8] bg-[#F0F0E9]/45 p-3 text-2xs">
                    <p className="font-semibold text-[#111412]">وضعیت قیمت هنگام ثبت</p>
                    <dl className="mt-2 space-y-1 text-[#343B36]">
                      <div>
                        <dt className="inline text-[#545A56]">نمایش در سایت: </dt>
                        <dd className="inline font-medium">{String(priceSnapshot.displayText ?? "—")}</dd>
                      </div>
                      <div>
                        <dt className="inline text-[#545A56]">حالت مؤثر: </dt>
                        <dd className="inline">{String(priceSnapshot.effectiveKind ?? "—")}</dd>
                      </div>
                      <div>
                        <dt className="inline text-[#545A56]">منقضی‌شده در لحظه ثبت: </dt>
                        <dd className="inline">{priceSnapshot.isExpired ? "بله" : "خیر"}</dd>
                      </div>
                      {priceSnapshot.rawSource ? (
                        <div>
                          <dt className="inline text-[#545A56]">منبع قیمت: </dt>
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
                  <li key={event.id} className="border-s-2 border-[#CFD2C8] ps-3">
                    <p className="text-2xs font-medium text-[#111412]">
                      {event.status ? INQUIRY_STATUS_LABEL[event.status] : "یادداشت"}
                      {event.user ? <span className="font-normal text-[#545A56]"> — {event.user.name}</span> : null}
                    </p>
                    {event.note ? <p className="mt-0.5 text-[0.68rem] leading-5 text-[#343B36]">{event.note}</p> : null}
                    <p className="mt-0.5 text-[0.62rem] text-[#545A56] tabular-nums">{formatJalali(event.createdAt, true)}</p>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-2xs text-[#545A56]">رخدادی ثبت نشده است.</p>
            )}
          </Card>

          <Card title="سابقهٔ مشتری">
            <p className="text-2xs text-[#545A56] tabular-nums">
              {inquiry.customer
                ? `${formatNumber(inquiry.customer.inquiryCount)} درخواست ثبت‌شده با این شماره`
                : "مشتری ثبت نشده است."}
            </p>
            {history.length ? (
              <ul className="mt-2.5 space-y-2 border-t border-[#E7E8E1] pt-2.5">
                {history.map((item) => (
                  <li key={item.id}>
                    <Link
                      href={`/admin/inquiries/${item.id}`}
                      className="flex items-center justify-between gap-2 text-2xs text-[#343B36] hover:text-[#24382F]"
                    >
                      <span className="font-mono font-medium" dir="ltr">
                        {item.trackingCode}
                      </span>
                      <span>{INQUIRY_STATUS_LABEL[item.status]}</span>
                      <span className="text-[#545A56] tabular-nums">{formatJalali(item.createdAt)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-2xs text-[#545A56]">درخواست دیگری از این شماره ثبت نشده است.</p>
            )}
            <Link
              href={`/admin/customers?q=${encodeURIComponent(inquiry.phone)}`}
              className="mt-3 inline-block text-2xs font-medium text-[#24382F] hover:underline"
            >
              مشاهدهٔ پروندهٔ مشتری
            </Link>
          </Card>

          <Card title="اطلاعات فنی ثبت">
            <dl className="space-y-2 text-2xs">
              <div className="flex justify-between gap-2">
                <dt className="text-[#545A56]">شناسه</dt>
                <dd className="font-mono text-[#111412]" dir="ltr">
                  {inquiry.id}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#545A56]">هش IP</dt>
                <dd className="font-mono text-[#111412]" dir="ltr">
                  {inquiry.ipHash ? `${inquiry.ipHash.slice(0, 12)}…` : "—"}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#545A56]">مرورگر</dt>
                <dd className="max-w-[10rem] truncate text-[#111412]" dir="ltr">
                  {inquiry.userAgent ?? "—"}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#545A56]">نقش‌های مجاز پیگیری</dt>
                <dd className="text-[#111412]">{ROLE_LABEL.SALES_OPERATOR} و بالاتر</dd>
              </div>
            </dl>
          </Card>
        </div>
      </div>
    </>
  );
}
