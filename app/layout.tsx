import Image from "next/image";
import { Inter } from "next/font/google";
import "./globals.css";
const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "Responses API Quickstart",
  description: "A secure-by-default Next.js starter for OpenAI Responses API",
  icons: { icon: "/openai.svg" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={inter.className}>
        {children}
        <Image className="logo" src="/openai.svg" alt="OpenAI Logo" width={32} height={32} unoptimized />
      </body>
    </html>
  );
}
