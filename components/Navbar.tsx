"use client";

import Link from "next/link";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useUser } from "@/hooks/useUser";
import { formatUnits } from "viem";

export default function Navbar() {
  const { usdcBalance } = useUser();

  return (
    <nav className="border-b border-neutral-200 dark:border-neutral-800 bg-white dark:bg-black">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-6">
          <Link href="/" className="text-xl font-bold tracking-tighter">
            DERIDE
          </Link>
          <div className="hidden md:flex gap-6 text-sm font-medium">
            <Link href="/" className="transition-colors hover:text-neutral-500">
              Rider
            </Link>
            <Link href="/driver/dashboard" className="transition-colors hover:text-neutral-500">
              Driver
            </Link>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="hidden md:block bg-neutral-100 dark:bg-neutral-900 px-4 py-2 rounded-lg text-sm font-medium">
            Balance: {usdcBalance ? formatUnits(usdcBalance, 6) : "0"} USDC
          </div>
          <ConnectButton />
        </div>
      </div>
    </nav>
  );
}
