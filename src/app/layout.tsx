import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Y3K Protocol | AI Swarm Intelligence",
  description: "Decentralized AI Agent Swarm for High-Frequency Arbitrage and Asset Discovery.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-black text-gray-100`}
      >
        <nav className="bg-black border-b border-green-900/30 sticky top-0 z-50 backdrop-blur-md bg-black/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center">
                <div className="flex-shrink-0 flex items-center gap-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-white font-mono font-bold text-xl tracking-widest">Y3K<span className="text-green-500">.AI</span></span>
                </div>
                <div className="hidden md:block">
                  <div className="ml-10 flex items-baseline space-x-4">
                    <a href="/web3" className="text-green-400 hover:bg-green-900/20 hover:text-green-300 px-3 py-2 rounded-md text-sm font-bold font-mono tracking-wide">
                      [ ENTER NEXUS ]
                    </a>
                    <a href="/terminal" className="text-gray-400 hover:text-white px-3 py-2 rounded-md text-sm font-medium font-mono">
                      TERMINAL
                    </a>
                    <a href="/vault" className="text-gray-400 hover:text-white px-3 py-2 rounded-md text-sm font-medium font-mono">
                      VAULT
                    </a>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="hidden md:flex items-center gap-2 text-[10px] font-mono text-gray-500">
                  <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                  SYSTEM ONLINE
                </div>
              </div>
            </div>
          </div>
        </nav>
        {children}
      </body>
    </html>
  );
}
