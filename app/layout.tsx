import type { Metadata } from "next";
import { Trirong, Mali } from "next/font/google";
import "./globals.css";

const trirong = Trirong({
  subsets: ["latin", "thai"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-trirong",
  display: "swap",
});

const mali = Mali({
  subsets: ["latin", "thai"],
  weight: ["400", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-mali",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Plant Cam Timelapse",
  description:
    "จัดแนวรูปต้นไม้ที่ถ่ายเอียงคนละทางให้ตรงกันด้วย 2 จุดอ้างอิง แล้ว export เป็นวิดีโอ timelapse — ทั้งหมดทำงานในเบราว์เซอร์ ไม่มีการอัปโหลดรูปไปไหน",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th" className={`${trirong.variable} ${mali.variable}`}>
      <head>
        <script
          defer
          src="https://umami-host-peerapongsms-projects.vercel.app/script.js"
          data-website-id="3f09453d-0b39-443e-8845-5e65611cc58a"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
