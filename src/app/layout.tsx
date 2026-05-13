import { Metadata } from "next";
import "react-multi-date-picker/styles/layouts/mobile.css";
import { mainFont } from "./font";
import "./globals.css";
import { MainLayout } from "./MainLayout";

export const metadata: Metadata = {
  title: "offline push",
  description: "offline push",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl">
      <head>
        {/* ICON AND FAVICON */}
        <link
          rel="icon"
          type="image/png"
          href="/favicon-96x96.png"
          sizes="96x96"
        />
        <link rel="shortcut icon" href="/favicon.ico" />
        <link
          rel="apple-touch-icon"
          sizes="180x180"
          href="/apple-touch-icon.png"
        />
        <meta name="apple-mobile-web-app-title" content="بیلان" />
      </head>
      <body className={`${mainFont.className} antialiased`}>
        <MainLayout>{children}</MainLayout>
      </body>
    </html>
  );
}
