import type { Metadata } from "next";
import { Inter, Cinzel } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });
const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-brand",
});

const SITE_URL = "https://ieee-steel.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "GSCON 2027 Session Portal — IEEE Gujarat Section Conference",
    template: "%s | GSCON 2027 Session Portal",
  },
  description:
    "Official GSCON 2027 Session Chair & Conference Management Portal for IEEE Gujarat Section at SVNIT Surat. Manage paper allocations, evaluations, and session feedback securely.",
  keywords: [
    "GSCON 2027",
    "IEEE Gujarat Section",
    "SVNIT Surat",
    "IEEE Conference",
    "Session Chair Portal",
    "Paper Evaluation",
  ],
  alternates: {
    canonical: "/login",
  },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "GSCON 2027 Session Portal",
    title: "GSCON 2027 Session Portal — IEEE Gujarat Section Conference",
    description:
      "Official GSCON 2027 Session Chair & Conference Management Portal for IEEE Gujarat Section at SVNIT Surat.",
    images: [
      {
        url: "/logo-gscon.png",
        width: 400,
        height: 200,
        alt: "GSCON 2027 — IEEE Gujarat Section Conference",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "GSCON 2027 Session Portal — IEEE Gujarat Section Conference",
    description:
      "Official GSCON 2027 Session Chair & Conference Management Portal for IEEE Gujarat Section at SVNIT Surat.",
    images: ["/logo-gscon.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={cinzel.variable}>
      <body className={`${inter.className} antialiased bg-gray-50 text-gray-900`}>
        {children}
      </body>
    </html>
  );
}
