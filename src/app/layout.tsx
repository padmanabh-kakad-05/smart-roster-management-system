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
        <div className="border-b border-[#e5dfd3] bg-[#e0f2fe] px-4 py-1.5 text-center text-xs font-medium text-[#0369a1]">
          Demo Project Preview &middot; Smart Roster Management System &middot; All schedules, teams, and credentials are sample demo data
        </div>
        {children}
      </body>
    </html>
  );
}
