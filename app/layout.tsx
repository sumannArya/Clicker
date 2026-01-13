import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Global Click Counter",
  description: "Click anywhere. Reveal progress.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-black text-white overflow-hidden">
        {children}
      </body>
    </html>
  );
}
