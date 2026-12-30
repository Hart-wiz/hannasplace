"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  Menu,
  Search,
  ShieldCheck,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatNaira } from "@/lib/utils";
import { getCartTotals, useCartStore } from "@/store/cart-store";

interface SearchResult {
  id: string;
  slug: string;
  title: string;
  fabricType: string;
  category: string;
  pricePerYard: number;
  imageUrl: string;
}

interface StorefrontHeaderProps {
  isAdmin?: boolean;
  isSignedIn?: boolean;
}

export function StorefrontHeader({
  isAdmin = false,
  isSignedIn = false,
}: StorefrontHeaderProps) {
  const router = useRouter();
  const { items, openCart } = useCartStore();
  const { itemCount } = getCartTotals(items);

  const [mounted, setMounted] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [searching, setSearching] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(
          `/api/search?q=${encodeURIComponent(query.trim())}`
        );
        const data = (await res.json()) as { results?: SearchResult[] };
        setResults(data.results ?? []);
        setShowDropdown(true);
      } catch {
        setResults([]);
      } finally {
        setSearching(false);
      }
    }, 240);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    setShowDropdown(false);
    if (query.trim()) {
      router.push(`/shop?search=${encodeURIComponent(query.trim())}`);
    } else {
      router.push("/shop");
    }
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#E7E0D6] bg-[#FAF8F5]/95 backdrop-blur-md no-print">
      {/* Top announcement ribbon */}
      <div className="bg-[#1C1917] text-[#FAF8F5] text-xs py-1.5 px-4 text-center">
        <span className="text-[#F5D08A] font-medium">Complimentary Nationwide Delivery</span>{" "}
        on orders above ₦150,000 · Use code{" "}
        <span className="font-semibold tracking-wider text-white">HANNA10</span>{" "}
        for 10% off your first wrapper
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Left: Mobile Menu + Brand */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden p-2 rounded-md text-[#1C1917] hover:bg-[#F3EDE4]"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <Link href="/" className="flex flex-col leading-none group">
            <span className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-[#1C1917] group-hover:text-[#B45309] transition-colors">
              Hanna&apos;s Place
            </span>
            <span className="text-[10px] uppercase tracking-[0.22em] text-[#B45309] font-medium">
              Fine African Textiles
            </span>
          </Link>
        </div>

        {/* Center Nav */}
        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#1C1917]">
          <Link href="/shop" className="hover:text-[#B45309] transition-colors">
            Shop All
          </Link>
          <Link
            href="/shop?category=ankara"
            className="hover:text-[#B45309] transition-colors"
          >
            Ankara
          </Link>
          <Link
            href="/shop?category=aso-oke"
            className="hover:text-[#B45309] transition-colors"
          >
            Aso-Oke
          </Link>
          <Link
            href="/shop?category=george"
            className="hover:text-[#B45309] transition-colors"
          >
            George &amp; Lace
          </Link>
          <Link
            href="/wholesale"
            className="hover:text-[#B45309] transition-colors"
          >
            Wholesale / Aso-Ebi
          </Link>
          <Link href="/about" className="hover:text-[#B45309] transition-colors">
            Our Story
          </Link>
        </nav>

        {/* Right: Live Search + Account + Cart */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div ref={searchRef} className="relative hidden md:block w-56 lg:w-64">
            <form onSubmit={handleSearchSubmit}>
              <Search className="h-4 w-4 text-[#8C857B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onFocus={() => results.length > 0 && setShowDropdown(true)}
                placeholder="Search Ankara, Lace, George..."
                className="w-full h-9 rounded-full border border-[#DFD6C9] bg-white pl-9 pr-3 text-xs text-[#1C1917] placeholder:text-[#8C857B] focus:outline-none focus:ring-2 focus:ring-[#B45309]"
              />
            </form>

            {showDropdown && (
              <div className="absolute right-0 mt-2 w-80 rounded-xl border border-[#E7E0D6] bg-white shadow-xl overflow-hidden z-50">
                {searching ? (
                  <p className="p-4 text-xs text-[#57534E]">Searching fabrics...</p>
                ) : results.length === 0 ? (
                  <p className="p-4 text-xs text-[#57534E]">
                    No fabrics matched &ldquo;{query}&rdquo;.
                  </p>
                ) : (
                  <div className="divide-y divide-[#F3EDE4]">
                    {results.map((item) => (
                      <Link
                        key={item.id}
                        href={`/product/${item.slug}`}
                        onClick={() => setShowDropdown(false)}
                        className="flex items-center gap-3 p-3 hover:bg-[#FAF8F5] transition-colors"
                      >
                        <div className="relative h-12 w-10 rounded overflow-hidden shrink-0 bg-[#F3EDE4]">
                          <Image
                            src={item.imageUrl}
                            alt={item.title}
                            fill
                            className="object-cover"
                            sizes="40px"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold text-[#1C1917] truncate">
                            {item.title}
                          </p>
                          <p className="text-[11px] text-[#57534E]">
                            {item.fabricType} · From {formatNaira(item.pricePerYard)}/yd
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {isAdmin && (
            <Button asChild variant="indigo" size="sm" className="hidden sm:inline-flex">
              <Link href="/admin">
                <ShieldCheck className="h-3.5 w-3.5" />
                Admin
              </Link>
            </Button>
          )}

          <Link
            href={isSignedIn ? "/account" : "/auth/login"}
            className="p-2 rounded-full text-[#1C1917] hover:bg-[#F3EDE4] transition-colors"
            aria-label="Account"
            title={isSignedIn ? "My Account" : "Sign In"}
          >
            <User className="h-5 w-5" />
          </Link>

          <button
            type="button"
            onClick={openCart}
            className="relative inline-flex items-center gap-2 rounded-full bg-[#1C1917] px-3.5 py-2 text-xs font-medium text-[#FAF8F5] hover:bg-[#B45309] transition-colors cursor-pointer"
            aria-label="Open shopping bag"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">Bag</span>
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#FAF8F5] px-1 text-[11px] font-bold text-[#1C1917]">
              {mounted ? itemCount : 0}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Drawer Nav */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#E7E0D6] bg-white px-4 py-4 space-y-3">
          <form onSubmit={handleSearchSubmit} className="relative">
            <Search className="h-4 w-4 text-[#8C857B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search fabrics, wrappers, colours..."
              className="w-full h-10 rounded-md border border-[#DFD6C9] pl-9 pr-3 text-sm"
            />
          </form>
          <div className="grid grid-cols-2 gap-2 text-sm font-medium">
            {[
              { href: "/shop", label: "Shop All Fabrics" },
              { href: "/shop?category=ankara", label: "Ankara & Wax" },
              { href: "/shop?category=aso-oke", label: "Aso-Oke" },
              { href: "/shop?category=george", label: "George Wrappers" },
              { href: "/shop?category=lace", label: "French & Swiss Lace" },
              { href: "/wholesale", label: "Wholesale / Aso-Ebi" },
              { href: "/account", label: "My Account" },
              { href: "/contact", label: "Contact Us" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-md px-3 py-2 hover:bg-[#FAF8F5] text-[#1C1917]"
              >
                {item.label}
              </Link>
            ))}
          </div>
          {isAdmin && (
            <Button asChild variant="indigo" className="w-full">
              <Link href="/admin" onClick={() => setMobileOpen(false)}>
                <ShieldCheck className="h-4 w-4" />
                Open Admin Dashboard
              </Link>
            </Button>
          )}
        </div>
      )}
    </header>
  );
}
