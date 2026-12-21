"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Play, RefreshCw } from "lucide-react";

type JobStatus = {
  jobId: string;
  intent: "run" | "refresh";
  status: "idle" | "running" | "done" | "error";
  completedSources: number;
  totalSources: number;
  currentSource: string | null;
  flashKey: "success" | "error" | null;
  flashMessage: string | null;
};

type ApiResponse = {
  ok?: boolean;
  kind?: "success" | "error";
  message?: string;
  redirectTo?: string;
  alreadyRunning?: boolean;
  job?: JobStatus;
};

const BUTTON_STYLES = {
  primary: "bg-[#24382F] text-[#F0F0E9] hover:bg-[#111412] border border-transparent",
  accent: "bg-[#3A5A3E] text-white hover:bg-[#2D4831] border border-transparent",
  danger: "bg-red-700 text-white hover:bg-red-800 border border-transparent",
  outline: "border border-[#CFD2C8] bg-white text-[#111412] hover:border-[#24382F] hover:bg-[#F0F0E9]/60",
} as const;

const BUTTON_SIZES = {
  sm: "px-2.5 py-1 text-[0.7rem]",
  md: "px-4 py-2 text-xs",
} as const;

function faDigits(num: number): string {
  return new Intl.NumberFormat("fa-IR").format(num);
}

async function parseApiJson(response: Response): Promise<ApiResponse> {
  const text = await response.text();
  try {
    return JSON.parse(text) as ApiResponse;
  } catch {
    return {
      ok: false,
      kind: "error",
      message: "پاسخ نامنتظره از سرور دریافت شد؛ چند لحظه بعد دوباره تلاش کنید.",
    };
  }
}

function navigateWithFlash(
  router: ReturnType<typeof useRouter>,
  returnPath: string,
  kind: "success" | "error",
  message: string,
) {
  const url = `${returnPath}?${kind}=${encodeURIComponent(message)}`;
  router.replace(url);
  router.refresh();
}

async function fetchJobStatus(): Promise<ApiResponse & { unauthorized: boolean }> {
  const res = await fetch("/api/admin/price-bot", {
    method: "GET",
    headers: { accept: "application/json" },
    cache: "no-store",
  });
  const data = await parseApiJson(res);
  return { ...data, unauthorized: res.status === 401 };
}

export function PriceBotRunnerButton({
  intent,
  returnPath,
  label,
  variant = "primary",
  size = "md",
  confirm,
}: {
  intent: "run" | "refresh";
  returnPath: string;
  label: string;
  variant?: "primary" | "accent" | "danger" | "outline";
  size?: "sm" | "md";
  confirm?: string;
}) {
  const router = useRouter();
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState<{ completed: number; total: number } | null>(null);
  const [inlineError, setInlineError] = useState<string | null>(null);
  const pollingRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mountedRef = useRef(true);

  const stopPolling = useCallback(() => {
    if (pollingRef.current) {
      clearTimeout(pollingRef.current);
      pollingRef.current = null;
    }
  }, []);

  const pollStatus = useCallback(
    async (activeJobId?: string) => {
      if (!mountedRef.current) return;
      try {
        const data = await fetchJobStatus();
        if (!mountedRef.current) return;
        if (data.unauthorized && data.redirectTo) {
          window.location.assign(data.redirectTo);
          return;
        }
        const job = data.job;
        if (!job) {
          setRunning(false);
          return;
        }
        if (job.status === "running") {
          setRunning(true);
          if (job.totalSources > 0) {
            setProgress({ completed: job.completedSources, total: job.totalSources });
          }
          pollingRef.current = setTimeout(() => {
            void pollStatus(activeJobId || job.jobId);
          }, 1500);
          return;
        }

        setRunning(false);
        setProgress(null);
        if ((job.status === "done" || job.status === "error") && job.flashMessage) {
          if (!activeJobId || job.jobId === activeJobId) {
            navigateWithFlash(router, returnPath, job.flashKey ?? "success", job.flashMessage);
          }
        }
      } catch {
        if (!mountedRef.current) return;
        pollingRef.current = setTimeout(() => {
          void pollStatus(activeJobId);
        }, 2500);
      }
    },
    [returnPath, router],
  );

  useEffect(() => {
    mountedRef.current = true;
    void (async () => {
      try {
        const data = await fetchJobStatus();
        if (!mountedRef.current) return;
        if (data.job?.status === "running") {
          setRunning(true);
          if (data.job.totalSources > 0) {
            setProgress({ completed: data.job.completedSources, total: data.job.totalSources });
          }
          pollingRef.current = setTimeout(() => {
            void pollStatus(data.job?.jobId);
          }, 1500);
        }
      } catch {
        // در صورت قطع موقت شبکه در بارگذاری اولیه مشکلی ایجاد نمی‌کند
      }
    })();

    return () => {
      mountedRef.current = false;
      stopPolling();
    };
  }, [pollStatus, stopPolling]);

  const handleClick = async () => {
    if (running) return;
    if (confirm && !window.confirm(confirm)) return;
    setInlineError(null);
    setRunning(true);
    setProgress(null);

    try {
      const res = await fetch("/api/admin/price-bot", {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/json" },
        body: JSON.stringify({ action: intent }),
      });
      const data = await parseApiJson(res);

      if (res.status === 401 && data.redirectTo) {
        window.location.assign(data.redirectTo);
        return;
      }

      if (res.status === 409 && data.alreadyRunning) {
        pollingRef.current = setTimeout(() => {
          void pollStatus(data.job?.jobId);
        }, 1200);
        return;
      }

      if (!res.ok) {
        setRunning(false);
        setInlineError(data.message ?? "اجرای عملیات ناموفق بود.");
        return;
      }

      pollingRef.current = setTimeout(() => {
        void pollStatus(data.job?.jobId);
      }, 1200);
    } catch {
      setRunning(false);
      setInlineError("ارتباط با سرور برقرار نشد؛ لطفاً اتصال را بررسی کنید و دوباره بزنید.");
    }
  };

  const Icon = intent === "refresh" ? RefreshCw : Play;
  const progressText =
    running && progress && progress.total > 0
        ? `در حال بررسی… (${faDigits(progress.completed)} از ${faDigits(progress.total)})`
        : running
          ? "در حال بررسی منابع…"
          : label;

  return (
    <div className="inline-flex flex-col items-start gap-1.5">
      <button
        type="button"
        disabled={running}
        onClick={() => void handleClick()}
        className={`inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${BUTTON_SIZES[size]} ${BUTTON_STYLES[variant]}`}
      >
        {running ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
        ) : (
          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
        )}
        <span className="tabular-nums">{progressText}</span>
      </button>
      {inlineError ? (
        <p role="alert" className="text-[0.68rem] leading-5 text-red-700">
          {inlineError}
        </p>
      ) : null}
    </div>
  );
}

export function PricesEnabledToggleButton({
  enabled,
  returnPath = "/admin/price-bot",
}: {
  enabled: boolean;
  returnPath?: string;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  const handleToggle = async () => {
    if (pending) return;
    setPending(true);
    try {
      const res = await fetch("/api/admin/price-bot", {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/json" },
        body: JSON.stringify({ action: "toggle_prices_enabled", enabled: !enabled }),
      });
      const data = await parseApiJson(res);
      if (res.status === 401 && data.redirectTo) {
        window.location.assign(data.redirectTo);
        return;
      }
      const kind = data.kind ?? (res.ok && data.ok ? "success" : "error");
      const message = data.message ?? (kind === "success" ? "وضعیت نمایش قیمت به‌روز شد." : "تغییر وضعیت ناموفق بود.");
      navigateWithFlash(router, returnPath, kind, message);
    } catch {
      navigateWithFlash(router, returnPath, "error", "ارتباط با سرور برقرار نشد؛ لطفاً دوباره تلاش کنید.");
    } finally {
      setPending(false);
    }
  };

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => void handleToggle()}
      className={`inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-[0.72rem] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
        enabled ? BUTTON_STYLES.outline : BUTTON_STYLES.accent
      }`}
    >
      {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" /> : null}
      <span>{pending ? "در حال تغییر…" : enabled ? "توقف نمایش قیمت" : "فعال‌سازی نمایش قیمت"}</span>
    </button>
  );
}

export function PriceBotApiForm({
  action,
  returnPath = "/admin/price-bot",
  submitLabel,
  submitVariant = "outline",
  submitSize = "sm",
  confirm,
  className = "",
  children,
}: {
  action:
    | "publish_reviewed_today"
    | "save_source"
    | "delete_source"
    | "toggle_source"
    | "cleanup_non_catalog";
  returnPath?: string;
  submitLabel: ReactNode;
  submitVariant?: "primary" | "accent" | "danger" | "outline";
  submitSize?: "sm" | "md";
  confirm?: string;
  className?: string;
  children?: ReactNode;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending) return;
    if (confirm && !window.confirm(confirm)) return;

    const formData = new FormData(event.currentTarget);
    const payload: Record<string, string> = { action };
    for (const [key, value] of formData.entries()) {
      if (typeof value === "string") {
        payload[key] = value.trim();
      }
    }

    setPending(true);
    try {
      const res = await fetch("/api/admin/price-bot", {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await parseApiJson(res);

      if (res.status === 401 && data.redirectTo) {
        window.location.assign(data.redirectTo);
        return;
      }

      const kind = data.kind ?? (res.ok && data.ok ? "success" : "error");
      const message = data.message ?? (kind === "success" ? "انجام شد." : "خطا در پردازش درخواست.");
      navigateWithFlash(router, returnPath, kind, message);
    } catch {
      navigateWithFlash(router, returnPath, "error", "ارتباط با سرور برقرار نشد؛ لطفاً دوباره تلاش کنید.");
    } finally {
      setPending(false);
    }
  };

  return (
    <form onSubmit={(event) => void handleSubmit(event)} className={className}>
      {children}
      <button
        type="submit"
        disabled={pending}
        className={`inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${BUTTON_SIZES[submitSize]} ${BUTTON_STYLES[submitVariant]}`}
      >
        {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" /> : null}
        <span>{pending ? "در حال انجام…" : submitLabel}</span>
      </button>
    </form>
  );
}
