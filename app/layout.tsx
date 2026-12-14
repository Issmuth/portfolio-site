import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ismael Muzemil · Software engineer in Addis Ababa",
  description: "I build mobile and web apps end to end, mostly in React Native, Next.js and Go. Currently working on Revet, Menitor and Cread.",
  icons: { icon: "/logo.jpg" },
  openGraph: {
    title: "Ismael Muzemil",
    description: "Software engineer in Addis Ababa. Mobile and web apps, end to end.",
    images: ["/logo.jpg"],
  },
};

export const viewport: Viewport = { themeColor: "#E7E2D6" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;700&family=Inter:wght@400;500;600&family=Courier+Prime:wght@400;700&family=IBM+Plex+Mono:wght@400;500&family=Caveat:wght@500;700&display=swap"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
