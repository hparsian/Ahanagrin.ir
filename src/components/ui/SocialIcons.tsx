export function WhatsAppIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12.03 2C6.51 2 2.02 6.48 2.02 12c0 1.94.55 3.76 1.52 5.31L2 22l4.84-1.48A9.94 9.94 0 0 0 12.03 22C17.55 22 22 17.52 22 12S17.55 2 12.03 2Zm5.8 14.12c-.24.68-1.4 1.3-1.95 1.38-.52.08-1.18.11-1.9-.12-.44-.14-1-.33-1.72-.64-3.03-1.31-5.01-4.37-5.16-4.57-.15-.2-1.23-1.64-1.23-3.13 0-1.49.78-2.22 1.06-2.52.28-.3.61-.38.81-.38.2 0 .41 0 .58.01.19.01.44-.07.69.53.25.6.86 2.1.94 2.25.08.15.13.33.03.53-.1.2-.15.33-.3.5-.15.18-.32.4-.46.53-.15.15-.31.32-.13.63.18.3.8 1.32 1.72 2.14 1.18 1.05 2.18 1.38 2.48 1.53.3.15.48.13.66-.08.18-.2.76-.88.96-1.18.2-.3.41-.25.68-.15.28.1 1.77.83 2.07.98.3.15.51.23.58.36.08.13.08.75-.16 1.43Z" />
    </svg>
  );
}

export function TelegramIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2Zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69.01-.03.01-.14-.05-.2-.06-.06-.16-.04-.23-.02-.1.02-1.7 1.08-4.79 3.17-.45.31-.86.46-1.23.45-.4-.01-1.18-.23-1.76-.42-.71-.23-1.27-.35-1.22-.74.03-.2.3-.41.82-.63 3.21-1.4 5.35-2.32 6.42-2.77 3.06-1.27 3.7-1.49 4.11-1.5.09 0 .3.02.43.13.11.09.14.21.15.33.01.09.02.28 0 .45Z" />
    </svg>
  );
}

export function BaleIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 2.25c-5.38 0-9.75 4.21-9.75 9.41 0 2.09.71 4.02 1.91 5.58-.23 1.49-.84 3.04-1.51 4.16a.45.45 0 0 0 .51.66c1.68-.4 3.49-1.04 4.82-1.69a10.07 10.07 0 0 0 4.02.82c5.38 0 9.75-4.21 9.75-9.53C21.75 6.46 17.38 2.25 12 2.25Z"
        fill="currentColor"
      />
      <path
        d="M7.6 12.15c1.55 2.38 4.46 3.56 7.36 2.86 1.54-.37 2.82-1.36 3.55-2.71"
        stroke="white"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <circle cx="8.9" cy="8.9" r="1.15" fill="white" />
      <circle cx="15.1" cy="8.9" r="1.15" fill="white" />
    </svg>
  );
}

export function PhoneIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={className} aria-hidden="true">
      <path
        d="M5.2 3.5h3.1c.5 0 .93.35 1.03.84l.66 3.1a1.05 1.05 0 0 1-.3.98l-1.7 1.65a13.2 13.2 0 0 0 5.95 5.95l1.65-1.7a1.05 1.05 0 0 1 .98-.3l3.1.66c.49.1.84.53.84 1.03v3.1c0 .62-.52 1.12-1.14 1.08C10.95 19.35 4.65 13.05 4.12 4.64A1.08 1.08 0 0 1 5.2 3.5Z"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function InstagramIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={className} aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" strokeWidth="1.9" />
      <circle cx="12" cy="12" r="4" strokeWidth="1.9" />
      <circle cx="17.5" cy="6.5" r="1.2" fill="currentColor" stroke="none" />
    </svg>
  );
}
