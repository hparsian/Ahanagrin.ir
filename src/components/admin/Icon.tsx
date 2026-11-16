const paths: Record<string, string> = {
  grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  inbox: "M4 13h4l2 3h4l2-3h4M4 13V6l1-2h14l1 2v7m-16 0v5h16v-5",
  users: "M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm8 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20c0-3 2.5-5 5-5s5 2 5 5m3-5c2.5 0 5 2 5 5",
  box: "M4 8l8-4 8 4v8l-8 4-8-4V8zm0 0 8 4m0 0 8-4m-8 4v8",
  layers: "m12 3 9 5-9 5-9-5 9-5zm9 9-9 5-9-5m18 4-9 5-9-5",
  tag: "M3 12V4h8l10 10-8 8L3 12zm5-3a1 1 0 1 0 0-2 1 1 0 0 0 0 2z",
  image: "M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15 9a1 1 0 1 0 0-2 1 1 0 0 0 0 2z",
  file: "M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h6",
  target: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zm0-4a5 5 0 1 0 0-10 5 5 0 0 0 0 10zm0-4a1 1 0 1 0 0-2 1 1 0 0 0 0 2z",
  home: "M4 11l8-7 8 7v9h-6v-6H10v6H4v-9z",
  menu: "M4 7h16M4 12h16M4 17h16",
  search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zm5-2 5 5",
  route: "M6 19a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm12-9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 13V9a4 4 0 0 1 4-4h5M18 11v3a4 4 0 0 1-4 4H9",
  settings: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm8-3a8 8 0 0 0-.2-1.6l2-1.5-2-3.4-2.3 1a8 8 0 0 0-2.7-1.6L14.4 2h-4l-.4 2.4a8 8 0 0 0-2.7 1.6l-2.3-1-2 3.4 2 1.5A8 8 0 0 0 4.8 12c0 .5.1 1.1.2 1.6l-2 1.5 2 3.4 2.3-1a8 8 0 0 0 2.7 1.6l.4 2.4h4l.4-2.4a8 8 0 0 0 2.7-1.6l2.3 1 2-3.4-2-1.5c.1-.5.2-1.1.2-1.6z",
  shield: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3zm-3 9 2 2 4-4",
  activity: "M3 12h4l3-7 4 14 3-7h4",
  server: "M5 4h14v6H5zM5 14h14v6H5zM8 7h.01M8 17h.01",
  logout: "M15 12H3m0 0 4-4m-4 4 4 4m6-11h6v14h-6",
};

export function AdminIcon({ name, className = "h-4 w-4" }: { name: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d={paths[name] ?? paths.grid} strokeWidth="1.5" />
    </svg>
  );
}
