import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FEET FIRST - KOLO Ankle Boots",
  description: "Feet First Minimalist Ankle Boots - Damen",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <body
        className="min-h-full bg-white text-[#2B2B2B]"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
