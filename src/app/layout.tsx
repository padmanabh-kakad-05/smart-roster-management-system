import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Smart Roster Management System",
  description: "Monthly roster planning, conflict detection, and coverage management for D2C operations teams.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#faf8f4] text-[#1e293b] antialiased">
        {children}
      </body>
    </html>
  );
}
