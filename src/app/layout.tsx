import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NagarSeva — AI-Powered Civic Grievance Portal",
  description:
    "AI-powered civic complaint resolution for TakeOver'26 Hackathon. Report issues, track complaints, and get instant resolution.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Outfit:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        {/* Animated background */}
        <div className="page-bg" />
        <div className="page-bg-orb" />
        {children}
      </body>
    </html>
  );
}
