"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Check, Copy } from "lucide-react";
import { submitInquiry, type InquiryFormState } from "@/app/actions/inquiry";
import { Button } from "@/components/ui/Button";
import { FieldError, FieldLabel, Hint, inputClass } from "@/components/ui/Field";
import { CheckIcon } from "@/components/ui/Icons";
import { WhatsAppIcon } from "@/components/ui/SocialIcons";
import { INQUIRY_TYPE_LABEL, UNITS } from "@/lib/constants";
import { useQuoteCart } from "./QuoteCartProvider";
import { formatQuoteCartSummary } from "@/lib/quote-cart";
import { formatNumber } from "@/lib/format";

const initialState: InquiryFormState = { status: "idle" };

type CategoryOption = { id: string; name: string };

export type VariantSelectionEventDetail = {
  productId: string;
  variantId: string;
  variantTitle: string;
  specsText: string;
  specsSnapshotJson: string;
  unit: string;
};

export function InquiryForm({
  type = "QUOTE",
  categories,
  defaultCategoryId,
  defaultProductId,
  defaultProductName,
  defaultVariantId,
  defaultVariantTitle,
  defaultSpecsText,
  defaultSpecsSnapshotJson,
  defaultQuantity,
  defaultUnit,
  sourcePath,
  compact = false,
  autoImportCart = false,
  title,
  description,
}: {
  type?: "QUOTE" | "PRE_INVOICE" | "ORDER_INQUIRY" | "CONTACT";
  categories: CategoryOption[];
  defaultCategoryId?: string;
  defaultProductId?: string;
  defaultProductName?: string;
  defaultVariantId?: string;
  defaultVariantTitle?: string;
  defaultSpecsText?: string;
  defaultSpecsSnapshotJson?: string;
  defaultQuantity?: string | number;
  defaultUnit?: string;
  sourcePath?: string;
  compact?: boolean;
  autoImportCart?: boolean;
  title?: string;
  description?: string;
}) {
  const [state, formAction, pending] = useActionState(submitInquiry, initialState);
  const startedAt = useRef(Date.now());

  const { items: cartItems, clearCart } = useQuoteCart();
  const [variantId, setVariantId] = useState(defaultVariantId ?? "");
  const [variantTitle, setVariantTitle] = useState(defaultVariantTitle ?? "");
  const [productNameText, setProductNameText] = useState(defaultProductName ?? "");
  const [specsText, setSpecsText] = useState(defaultSpecsText ?? "");
  const [specsSnapshotJson, setSpecsSnapshotJson] = useState(defaultSpecsSnapshotJson ?? "");
  const [descriptionText, setDescriptionText] = useState("");
  const [importedCart, setImportedCart] = useState(false);
  const [unit, setUnit] = useState(
    defaultUnit || defaultUnitForCategory(categories.find((c) => c.id === defaultCategoryId)?.name),
  );
  const unitTouched = useRef(Boolean(defaultUnit));
  const [copiedCode, setCopiedCode] = useState(false);

  const canImportCart = (type === "QUOTE" || type === "PRE_INVOICE") && cartItems.length > 0;

  useEffect(() => {
    if (defaultProductName !== undefined) setProductNameText(defaultProductName);
  }, [defaultProductName]);

  useEffect(() => {
    if (state.status === "success" && importedCart) {
      clearCart();
    }
  }, [state.status, importedCart, clearCart]);

  function handleImportCart() {
    const summary = formatQuoteCartSummary(cartItems);
    if (!summary) return;
    setDescriptionText((prev) => (prev.trim() ? `${prev.trim()}\n\n${summary}` : summary));
    setProductNameText((prev) => prev.trim() || `لیست چندقلمی (${formatNumber(cartItems.length)} قلم)`);
    setImportedCart(true);
  }

  useEffect(() => {
    if (!autoImportCart || importedCart || !canImportCart) return;
    const summary = formatQuoteCartSummary(cartItems);
    if (!summary) return;
    setDescriptionText((prev) => (prev.trim() ? `${prev.trim()}\n\n${summary}` : summary));
    setProductNameText((prev) => prev.trim() || `لیست چندقلمی (${formatNumber(cartItems.length)} قلم)`);
    setImportedCart(true);
  }, [autoImportCart, importedCart, canImportCart, cartItems]);

  useEffect(() => {
    setVariantId(defaultVariantId ?? "");
  }, [defaultVariantId]);

  useEffect(() => {
    setVariantTitle(defaultVariantTitle ?? "");
  }, [defaultVariantTitle]);

  useEffect(() => {
    if (defaultSpecsText !== undefined) setSpecsText(defaultSpecsText);
  }, [defaultSpecsText]);

  useEffect(() => {
    if (defaultSpecsSnapshotJson !== undefined) setSpecsSnapshotJson(defaultSpecsSnapshotJson);
  }, [defaultSpecsSnapshotJson]);

  useEffect(() => {
    if (defaultUnit) setUnit(defaultUnit);
  }, [defaultUnit]);

  useEffect(() => {
    if (!defaultProductId) return;
    const handler = (event: Event) => {
      const custom = event as CustomEvent<VariantSelectionEventDetail>;
      const detail = custom.detail;
      if (!detail || detail.productId !== defaultProductId) return;
      setVariantId(detail.variantId);
      setVariantTitle(detail.variantTitle);
      setSpecsText(detail.specsText);
      setSpecsSnapshotJson(detail.specsSnapshotJson);
      if (detail.unit) setUnit(detail.unit);
    };
    window.addEventListener("ahanagrin:variant-change", handler as EventListener);
    return () => window.removeEventListener("ahanagrin:variant-change", handler as EventListener);
  }, [defaultProductId]);

  if (state.status === "success") {
    return (
      <div className="surface p-6 sm:p-8" role="status" aria-live="polite">
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
          <CheckIcon className="h-5 w-5" />
        </div>
        <h2 className="mt-4 text-lg">درخواست شما ثبت شد</h2>
        <p className="mt-2 text-sm leading-7 text-steel-600">
          {state.message ?? "کارشناس فروش درخواست شما را بررسی می‌کند."}
        </p>
        {state.trackingCode && state.trackingCode !== "—" ? (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-steel-200 bg-steel-50 px-4 py-3">
            <div>
              <span className="text-xs text-steel-500">کد پیگیری استعلام</span>
              <p className="mt-1 font-mono text-lg font-semibold tracking-wider text-ink-950 tabular-nums" dir="ltr">
                {state.trackingCode}
              </p>
            </div>
            <button
              type="button"
              onClick={async () => {
                if (!state.trackingCode) return;
                try {
                  await navigator.clipboard.writeText(state.trackingCode);
                  setCopiedCode(true);
                  window.setTimeout(() => setCopiedCode(false), 2000);
                } catch {
                  // خطای دسترسی کلیپ‌بورد نادیده گرفته می‌شود
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-steel-300 bg-white px-3 py-1.5 text-2xs font-medium text-ink-900 transition-colors hover:border-ink-700"
            >
              {copiedCode ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                  <span>کپی شد</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 text-steel-500" aria-hidden="true" />
                  <span>کپی کد</span>
                </>
              )}
            </button>
          </div>
        ) : null}
        <p className="mt-4 rounded-xl bg-amber-50 px-4 py-3 text-xs leading-6 text-amber-800">
          این یک «درخواست استعلام» است و به معنی تأیید سفارش، قیمت یا موجودی نیست. برای نهایی‌سازی، واحد فروش
          با شما تماس می‌گیرد.
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          {state.whatsappUrl ? (
            <a
              href={state.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="ارسال جزئیات و کد پیگیری در واتس‌اپ"
              title="ارسال جزئیات در واتس‌اپ"
              className="inline-flex items-center gap-2 rounded-md bg-[#24382F] px-4 py-2 text-xs font-semibold text-[#F0F0E9] transition-colors hover:bg-[#111412]"
            >
              <WhatsAppIcon className="h-4 w-4 text-white" />
              <span>ارسال جزئیات و کد پیگیری</span>
            </a>
          ) : null}
          <Link href="/order-inquiry" className="rounded-lg border border-steel-300 px-3.5 py-2 text-xs hover:border-ink-700">
            پیگیری با کد استعلام
          </Link>
          <Link href="/products" className="rounded-lg bg-ink-900 px-3.5 py-2 text-xs text-white hover:bg-ink-800">
            مشاهدهٔ محصولات
          </Link>
        </div>
      </div>
    );
  }

  const errors = state.errors ?? {};
  const availableUnits = UNITS.includes(unit as (typeof UNITS)[number])
    ? [...UNITS]
    : [unit, ...UNITS];

  return (
    <form action={formAction} className={`surface p-5 sm:p-7 ${compact ? "" : ""}`} noValidate>
      <input type="hidden" name="type" value={type} />
      <input type="hidden" name="productId" value={defaultProductId ?? ""} />
      <input type="hidden" name="variantId" value={variantId} />
      <input type="hidden" name="specsSnapshotJson" value={specsSnapshotJson} />
      <input type="hidden" name="sourcePath" value={sourcePath ?? ""} />
      <input type="hidden" name="formStartedAt" value={startedAt.current} />
      <div className="hidden" aria-hidden="true">
        <label htmlFor={`website-${type}`}>وب‌سایت</label>
        <input id={`website-${type}`} name="website" tabIndex={-1} autoComplete="off" />
      </div>

      {title ? <h2 className="text-lg sm:text-xl">{title}</h2> : null}
      {description ? <p className="mt-2 text-sm leading-7 text-steel-600">{description}</p> : null}

      {variantTitle ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-ember-300/70 bg-ember-50 px-3.5 py-2.5 text-xs text-ink-900">
          <span>
            تنوع / مشخصه انتخاب‌شده: <strong className="font-semibold">{variantTitle}</strong>
          </span>
          <span className="text-2xs text-ember-800">ثبت همراه با جزئیات فنی در پروندهٔ استعلام</span>
        </div>
      ) : null}

      {canImportCart && !importedCart ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#24382F]/30 bg-[#F7F7F3] px-3.5 py-3 text-xs text-ink-900">
          <span>
            شما <strong className="font-semibold tabular-nums">{formatNumber(cartItems.length)} قلم</strong> در سبد استعلام چندقلمی دارید.
          </span>
          <button
            type="button"
            onClick={handleImportCart}
            className="rounded-lg bg-[#24382F] px-3 py-1.5 text-2xs font-semibold text-[#F0F0E9] transition-colors hover:bg-[#111412]"
          >
            درج همهٔ اقلام در این فرم
          </button>
        </div>
      ) : importedCart ? (
        <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-2xs text-emerald-800">
          اقلام سبد استعلام در بخش توضیحات درج شدند؛ پس از ثبت موفق درخواست، سبد به‌صورت خودکار خالی می‌شود.
        </div>
      ) : null}

      <div className={`mt-5 grid gap-4 sm:grid-cols-2 ${title ? "" : "mt-0"}`}>
        {type === "ORDER_INQUIRY" ? (
          <div className="sm:col-span-2">
            <FieldLabel htmlFor={`trackingCode-${type}`} optional>
              کد پیگیری استعلام
            </FieldLabel>
            <input
              id={`trackingCode-${type}`}
              name="trackingCode"
              dir="ltr"
              className={`${inputClass} font-mono`}
              placeholder="AG-XXXXXX"
            />
            <Hint>اگر کد پیگیری را ندارید، شمارهٔ تلفن ثبت‌شده را وارد کنید؛ کارشناس بررسی می‌کند.</Hint>
          </div>
        ) : null}
        <div>
          <FieldLabel htmlFor={`name-${type}`}>نام و نام خانوادگی</FieldLabel>
          <input
            id={`name-${type}`}
            name="name"
            required
            autoComplete="name"
            className={inputClass}
            placeholder="مثلاً محمد رضایی"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? `name-error-${type}` : undefined}
          />
          <div id={`name-error-${type}`}>
            <FieldError message={errors.name} />
          </div>
        </div>
        <div>
          <FieldLabel htmlFor={`phone-${type}`}>شمارهٔ تماس</FieldLabel>
          <input
            id={`phone-${type}`}
            name="phone"
            required
            inputMode="tel"
            autoComplete="tel"
            dir="ltr"
            className={`${inputClass} text-start`}
            placeholder="09121234567"
            aria-invalid={Boolean(errors.phone)}
          />
          <FieldError message={errors.phone} />
        </div>
        <div>
          <FieldLabel htmlFor={`company-${type}`} optional>
            نام شرکت
          </FieldLabel>
          <input id={`company-${type}`} name="company" className={inputClass} autoComplete="organization" />
          <FieldError message={errors.company} />
        </div>
        <div>
          <FieldLabel htmlFor={`city-${type}`} optional>
            شهر تحویل
          </FieldLabel>
          <input
            id={`city-${type}`}
            name="city"
            className={inputClass}
            placeholder="تهران"
            autoComplete="address-level2"
          />
          <FieldError message={errors.city} />
        </div>
        <div>
          <FieldLabel htmlFor={`categoryId-${type}`} optional>
            گروه محصول
          </FieldLabel>
          <select
            id={`categoryId-${type}`}
            name="categoryId"
            className={inputClass}
            defaultValue={defaultCategoryId ?? ""}
            onChange={(event) => {
              if (unitTouched.current) return;
              const name = categories.find((c) => c.id === event.target.value)?.name;
              setUnit(defaultUnitForCategory(name));
            }}
          >
            <option value="">انتخاب کنید</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          <FieldError message={errors.categoryId} />
        </div>
        <div>
          <FieldLabel htmlFor={`productNameText-${type}`} optional>
            محصول مورد نظر
          </FieldLabel>
          <input
            id={`productNameText-${type}`}
            name="productNameText"
            className={inputClass}
            value={productNameText}
            onChange={(e) => setProductNameText(e.target.value)}
            placeholder="مثلاً قوطی ۴۰×۴۰ ضخامت ۲"
          />
          <FieldError message={errors.productNameText} />
        </div>
        <div>
          <FieldLabel htmlFor={`specsText-${type}`} optional>
            مشخصات و ابعاد
          </FieldLabel>
          <input
            id={`specsText-${type}`}
            name="specsText"
            className={inputClass}
            value={specsText}
            onChange={(e) => setSpecsText(e.target.value)}
            placeholder="مقطع، ضخامت، طول، استاندارد"
          />
          <FieldError message={errors.specsText} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <FieldLabel htmlFor={`quantity-${type}`} optional>
              مقدار
            </FieldLabel>
            <input
              id={`quantity-${type}`}
              name="quantity"
              inputMode="numeric"
              defaultValue={defaultQuantity ?? ""}
              className={inputClass}
              placeholder="۱۰"
            />
            <FieldError message={errors.quantity} />
          </div>
          <div>
            <FieldLabel htmlFor={`unit-${type}`} optional>
              واحد
            </FieldLabel>
            <select
              id={`unit-${type}`}
              name="unit"
              className={inputClass}
              value={unit}
              onChange={(e) => {
                unitTouched.current = true;
                setUnit(e.target.value);
              }}
            >
              {availableUnits.map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="sm:col-span-2">
          <FieldLabel htmlFor={`description-${type}`} optional>
            توضیحات
          </FieldLabel>
          <textarea
            id={`description-${type}`}
            name="description"
            rows={4}
            value={descriptionText}
            onChange={(e) => setDescriptionText(e.target.value)}
            className={inputClass}
            placeholder="مقصد تحویل، زمان مورد نیاز، مشخصات فنی یا هر توضیح مؤثر دیگر"
          />
          <FieldError message={errors.description} />
        </div>
        <div className="sm:col-span-2">
          <FieldLabel htmlFor={`attachment-${type}`} optional>
            پیوست (فایل نقشه یا لیست سفارش)
          </FieldLabel>
          <input
            id={`attachment-${type}`}
            name="attachment"
            type="file"
            accept=".pdf,.jpg,.jpeg,.png,.webp"
            className="block w-full cursor-pointer rounded-xl border border-dashed border-steel-300 bg-steel-50/60 px-3 py-3 text-xs text-steel-600 file:me-3 file:rounded-lg file:border-0 file:bg-white file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-ink-800 file:shadow-sm"
          />
          <Hint>PDF یا تصویر، حداکثر ۵ مگابایت.</Hint>
          <FieldError message={errors.attachment} />
        </div>
        <fieldset className="sm:col-span-2">
          <legend className="mb-2 text-[0.8rem] font-medium text-ink-800">روش ترجیحی ارتباط</legend>
          <div className="flex flex-wrap gap-2">
            {[
              { value: "PHONE", label: "تماس تلفنی" },
              { value: "WHATSAPP", label: "واتس‌اپ", isWhatsApp: true },
              { value: "SMS", label: "پیامک" },
              { value: "EMAIL", label: "ایمیل" },
            ].map((option, index) => (
              <label
                key={option.value}
                title={option.label}
                className="flex cursor-pointer items-center gap-2 rounded-lg border border-steel-300 px-3 py-2 text-xs text-steel-700 transition-colors has-[:checked]:border-ember-500 has-[:checked]:bg-ember-50 has-[:checked]:text-ink-950"
              >
                <input
                  type="radio"
                  name="preferredContact"
                  value={option.value}
                  defaultChecked={index === 0}
                  className="h-3.5 w-3.5 accent-ember-600"
                />
                {option.isWhatsApp ? (
                  <>
                    <WhatsAppIcon className="h-4 w-4 text-[#25D366]" />
                    <span>{option.label}</span>
                  </>
                ) : (
                  option.label
                )}
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      {state.status === "error" && state.message ? (
        <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-xs leading-6 text-red-700">
          {state.message}
        </p>
      ) : null}

      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Button type="submit" size="lg" disabled={pending} className="w-full sm:w-auto">
          {pending ? "در حال ارسال…" : type === "ORDER_INQUIRY" ? "ثبت پیگیری" : "ثبت درخواست"}
        </Button>
        <p className="text-2xs leading-5 text-steel-500">
          ثبت درخواست به معنی سفارش قطعی نیست. اطلاعات شما فقط برای پاسخ به همین استعلام استفاده می‌شود.
        </p>
      </div>
      <p className="mt-3 text-2xs leading-5 text-steel-400">
        {INQUIRY_TYPE_LABEL[type]} — پاسخ‌گویی در ساعات کاری دفتر مرکزی انجام می‌شود.
      </p>
    </form>
  );
}

export function defaultUnitForCategory(categoryName?: string): string {
  if (categoryName && categoryName.includes("ورق")) return "کیلوگرم";
  return "شاخه";
}
