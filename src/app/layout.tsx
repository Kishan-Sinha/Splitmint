import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "Splitmint",
  description: "Modern bill splitting and finance tracking",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen flex flex-col pt-24 pb-10 bg-[url('/bg-gradient.png')] bg-cover bg-fixed bg-no-repeat relative">
        {/* Ambient background effects */}
        <div className="fixed top-0 left-0 w-full h-full pointer-events-none z-[-1] overflow-hidden">
          <div className="absolute top-[-10%] left-[20%] w-[500px] h-[500px] bg-purple-600/20 rounded-full blur-[120px]" />
          <div className="absolute bottom-[10%] right-[10%] w-[400px] h-[400px] bg-pink-600/10 rounded-full blur-[100px]" />
        </div>

        <Header />
        <main className="flex-1 w-full max-w-5xl mx-auto px-6 z-10">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
