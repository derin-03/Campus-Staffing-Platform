import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "OAU Campus Staffing",
  description:
    "Verified OAU students on demand. Escrow-backed payouts via Novac and instant 4-digit OTP check-out settlement.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={sans.variable}>
      <body className="bento-canvas min-h-screen font-sans antialiased">
        {children}
      </body>
    </html>
  );
}