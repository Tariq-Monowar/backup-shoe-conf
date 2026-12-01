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
    <html lang="de" className="h-full antialiased" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;1,400&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        className="min-h-full bg-[#FAF6F2] text-[#2B2B2B]"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
