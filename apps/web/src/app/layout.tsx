import type { Metadata, Viewport } from "next";
import { Space_Grotesk, Noto_Sans_TC, JetBrains_Mono } from "next/font/google";
import { AuthProvider } from "@/components/AuthContext";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  weight: ["400", "500", "600", "700"],
});

const notoSansTC = Noto_Sans_TC({
  subsets: ["latin"],
  variable: "--font-noto-sans-tc",
  weight: ["400", "500", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://hk-powerlifting.vercel.app"),
  title: "港力 HKBarbell | 全港 256 間健身室健力評分地圖 ＋ 一鍵課表",
  description:
    "香港健力免費工具箱：全港 256 間健身室（24/7、Anytime、Snap、EFX24、GO24、Pure、獨立鐵館）地政署地圖＋港鐵搵場評分、一鍵生成 Candito / 5/3/1 課表、IPF 槓片配重與 GL/RPE 計算器。",
  keywords: [
    "香港健力",
    "HKBarbell",
    "港力",
    "香港健身室評分",
    "24/7 Fitness 深蹲架",
    "Anytime Fitness 香港",
    "Snap Fitness 香港",
    "EFX24",
    "IPF GL Points",
    "Candito 6-Week",
    "5/3/1 課表",
    "HKWPA",
    "SBD 訓練日誌",
  ],
  manifest: "/manifest.json",
  openGraph: {
    type: "website",
    locale: "zh_HK",
    url: "https://hk-powerlifting.vercel.app",
    siteName: "港力 HKBarbell",
    title: "港力 HKBarbell｜全港 256 間健身室健力評分地圖 ＋ 一鍵課表",
    description:
      "免費免下載！查全港 256 間 24/7・Anytime・Snap・EFX24・獨立鐵館健力評分與港鐵步行地圖，一鍵生成 3–6 週經典健力課表自動填滿月曆。",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "港力 HKBarbell — 全港 256 間健身室健力評分地圖與一鍵健力課表",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "港力 HKBarbell｜全港 256 間健身室健力評分地圖 ＋ 一鍵課表",
    description:
      "香港健力免費工具箱：GPS／港鐵站搵場地圖、實名健力評分、Candito / 5/3/1 一鍵課表、IPF 槓片計算器。",
    images: ["/og-image.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#0d0f12",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="zh-HK"
      className={`${spaceGrotesk.variable} ${notoSansTC.variable} ${jetbrainsMono.variable} dark`}
    >
      <body className="min-h-screen antialiased selection:bg-red-600/30 selection:text-white">
        <AuthProvider>{children}</AuthProvider>
        <Analytics />
      </body>
    </html>
  );
}
