import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Providers } from "./providers";

const supreme = localFont({
  src: [
    { path: "./font/Supreme-Bold.woff2", weight: "700", style: "normal" },
    { path: "./font/Supreme-Medium.woff2", weight: "500", style: "normal" },
    { path: "./font/Supreme-Regular.woff2", weight: "400", style: "normal" },
  ],
  variable: "--font-supreme",
  display: "swap",
});

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${supreme.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
