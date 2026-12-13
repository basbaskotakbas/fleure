"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Menu, ShoppingBag, X } from "lucide-react";
import { siteConfig } from "@/config/site";
import { useCart } from "@/store/cart";
import { WhatsAppIcon, WhatsAppLink } from "./WhatsApp";

const nav = [
  { href: "/collection", label: "Collection" },
  { href: "/builder", label: "Create a bouquet" },
  { href: "/#atelier", label: "Atelier" },
  { href: "/#care", label: "Care & delivery" },
  { href: "/#contact", label: "Contact" },
];

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`font-display text-[26px] leading-none tracking-[0.18em] ${className}`} aria-label={`${siteConfig.name} home`}>
      {siteConfig.name}
    </Link>
  );
}

export function Header() {
  const path = usePathname();
  const count = useCart((s) => s.items.reduce((n, i) => n + i.quantity, 0));
  const setOpen = useCart((s) => s.setOpen);
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const overHero = path === "/";

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- close the menu after navigation
    setMenu(false);
  }, [path]);

  useEffect(() => {
    document.documentElement.style.overflow = menu ? "hidden" : "";
  }, [menu]);

  const solid = !overHero || scrolled || menu;

  return (
    <>
    <header
      className={`fixed inset-x-0 top-0 z-50 h-[var(--header-h)] transition-[background-color,border-color] duration-500 ${
        solid ? "border-b border-line bg-ivory/92 backdrop-blur-md" : "border-b border-transparent bg-transparent"
      }`}
    >
      <div className="wrap flex h-full items-center justify-between gap-6">
        <Logo />
        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-8 text-[13px] font-medium tracking-[0.04em]">
            {nav.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className={`link-draw py-2 ${path === n.href ? "bg-[length:100%_1px]" : ""}`}>
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-1">
          <WhatsAppLink label="Order via WhatsApp" className="hidden h-11 items-center gap-2 px-3 text-[13px] font-medium sm:flex">
            <WhatsAppIcon className="h-[18px] w-[18px] text-sage" />
            <span className="link-draw hidden xl:inline">WhatsApp</span>
          </WhatsAppLink>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="relative flex h-11 w-11 items-center justify-center transition-transform hover:-translate-y-px"
            aria-label={`Open bag, ${count} ${count === 1 ? "item" : "items"}`}
          >
            <ShoppingBag className="h-[20px] w-[20px]" strokeWidth={1.4} />
            {count > 0 && (
              <span className="absolute right-1 top-1.5 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-charcoal px-1 text-[10px] font-semibold text-ivory">
                {count}
              </span>
            )}
          </button>
          <button
            type="button"
            className="flex h-11 w-11 items-center justify-center lg:hidden"
            aria-expanded={menu}
            aria-controls="mobile-menu"
            aria-label={menu ? "Close menu" : "Open menu"}
            onClick={() => setMenu((m) => !m)}
          >
            {menu ? <X className="h-5 w-5" strokeWidth={1.4} /> : <Menu className="h-5 w-5" strokeWidth={1.4} />}
          </button>
        </div>
      </div>
    </header>
      {/* Outside <header>: its backdrop-filter would make it the containing block of this fixed panel. */}
      <AnimatePresence>
        {menu && (
          <motion.nav
            id="mobile-menu"
            aria-label="Mobile"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-x-0 bottom-0 top-[var(--header-h)] z-50 overflow-y-auto bg-ivory lg:hidden"
          >
            <ul className="wrap flex flex-col pt-8">
              {nav.map((n, i) => (
                <motion.li key={n.href} initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.04 * i + 0.05, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}>
                  <Link href={n.href} className="font-display block border-b border-line py-5 text-[38px]">
                    {n.label}
                  </Link>
                </motion.li>
              ))}
            </ul>
            <div className="wrap mt-10 pb-10">
              <WhatsAppLink className="btn btn-quiet w-full">
                <WhatsAppIcon /> Order via WhatsApp
              </WhatsAppLink>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  );
}
