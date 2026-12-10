import type { Metadata, Viewport } from "next";
import "@fontsource-variable/cairo";
import "@fontsource-variable/noto-sans-arabic";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://wastetrace.example"),
  title: {
    default: "WasteTrace | منصة ذكية لرصد المخلفات",
    template: "%s | WasteTrace",
  },
  description:
    "WasteTrace منصة تربط بلاغات المخلفات بالجهات المختصة ومراكز إعادة التدوير، وتحوّل بيانات الموقع والكمية إلى قرارات قابلة للمتابعة.",
  keywords: [
    "إدارة المخلفات",
    "إعادة التدوير",
    "بلاغات المخلفات",
    "خريطة المخلفات",
    "WasteTrace",
  ],
  authors: [{ name: "WasteTrace Team" }],
  openGraph: {
    title: "WasteTrace | منصة ذكية لرصد المخلفات",
    description:
      "من المخلفات المبعثرة إلى بيانات موحّدة: بلاغات، مواقع، كميات، وفرص إعادة تدوير في مسار واحد.",
    locale: "ar_EG",
    type: "website",
    siteName: "WasteTrace",
  },
  twitter: {
    card: "summary_large_image",
    title: "WasteTrace | منصة ذكية لرصد المخلفات",
    description: "نحوّل بلاغات المخلفات إلى قرارات قابلة للمتابعة.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#123B2A",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl">
      <body>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:right-4 focus:top-4 focus:z-[100] focus:rounded-xl focus:bg-forest focus:px-4 focus:py-2.5 focus:text-sm focus:font-bold focus:text-white focus:shadow-lg"
        >
          تجاوز إلى المحتوى
        </a>
        {children}
      </body>
    </html>
  );
}
