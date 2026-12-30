import type { Metadata, Viewport } from "next";
import { Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: "Hanna's Place | Luxury African Wrappers, Ankara, Lace & Fine Textiles",
    template: "%s | Hanna's Place",
  },
  description:
    "Discover authentic African wrappers, Dutch Wax Ankara, hand-loomed Aso-Oke, Intorica George, French Bridal Lace, Adire, Silk, and fine fabrics by the yard or full 6-yard piece. Fast nationwide delivery across Nigeria.",
  keywords: [
    "African wrappers",
    "Ankara fabric Nigeria",
    "Aso-Oke Lagos",
    "George wrapper",
    "French bridal lace",
    "Adire fabric",
    "wholesale African fabrics",
    "Hanna's Place textiles",
  ],
  openGraph: {
    type: "website",
    locale: "en_NG",
    url: appUrl,
    siteName: "Hanna's Place",
    title: "Hanna's Place | Luxury African Wrappers & Fine Textiles",
    description:
      "Authentic Ankara, Aso-Oke, George, French Lace, Adire & Luxury Fabrics — sold by the yard, half-piece, full 6-yard piece, or wholesale bundle.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Hanna's Place | Luxury African Wrappers & Fine Textiles",
    description:
      "Authentic African wrappers and fine textiles delivered nationwide across Nigeria.",
  },
};

export const viewport: Viewport = {
  themeColor: "#FAF8F5",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${plusJakarta.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-[#FAF8F5] text-[#1C1917] font-sans antialiased">
        {children}
        <Toaster
          position="bottom-right"
          richColors
          toastOptions={{
            style: {
              background: "#FFFFFF",
              border: "1px solid #E7E0D6",
              color: "#1C1917",
            },
          }}
        />
      </body>
    </html>
  );
}
