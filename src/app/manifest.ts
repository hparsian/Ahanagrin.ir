import type { MetadataRoute } from "next";
import { SITE_NAME } from "@/lib/constants";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE_NAME} — تأمین پروفیل، ورق و مقاطع فولادی`,
    short_name: SITE_NAME,
    description:
      "تأمین‌کنندهٔ پروفیل صنعتی و ساختمانی، قوطی پروفیل، ورق سیاه، روغنی، گالوانیزه و رنگی، تیرآهن، میلگرد، نبشی، ناودانی و لوله فولادی در تهران و سراسر ایران.",
    start_url: "/",
    display: "standalone",
    dir: "rtl",
    lang: "fa-IR",
    background_color: "#E7E8E1",
    theme_color: "#111412",
    icons: [
      {
        src: "/icons/favicon-48x48.png",
        sizes: "48x48",
        type: "image/png",
      },
      {
        src: "/icons/icon-192x192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icons/icon-512x512.png",
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: "/icons/icon-maskable-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
