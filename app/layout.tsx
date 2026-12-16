import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "CampusShift — Campus gigs, paid instantly",
  description:
    "CampusShift connects students with short paid jobs. The money is locked safely before the job starts and lands in your wallet the moment you finish.",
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
