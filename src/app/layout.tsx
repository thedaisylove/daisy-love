import type { Metadata } from "next";
import { Fredoka, Nunito } from "next/font/google";
import "./globals.css";

const fredoka = Fredoka({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-fredoka",
  display: "swap",
});

const nunito = Nunito({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-nunito",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Made by Daisy's Love — Pet Accessories & Handmade Gifts",
  description:
    "Kawaii luxury handmade pet collars, 3D custom pet name tags, paw paintings, birthday & welcome gift boxes, photo frames, and plush pet toys crafted with love.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${fredoka.variable} ${nunito.variable}`}>
      <body className="min-h-screen bg-[#FFF6FA] text-[#351C4D] selection:bg-[#FF7EB9]/30 selection:text-[#6A329F]">
        {children}
      </body>
    </html>
  );
}
