"use client"; 

import React, { useRef, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";

export function NavHeader() {
  const [position, setPosition] = useState({
    left: 0,
    width: 0,
    opacity: 0,
  });

  return (
    <nav className="fixed top-6 left-0 right-0 z-50 flex justify-center w-full px-4">
      <ul
        className="relative flex w-fit rounded-full border border-glass-border bg-glass-bg backdrop-blur-md p-1 shadow-ticket"
        onMouseLeave={() => setPosition((pv) => ({ ...pv, opacity: 0 }))}
      >
        <Tab href="/" setPosition={setPosition}>Home</Tab>
        <Tab href="/search" setPosition={setPosition}>Find your room</Tab>
        <Tab href="/magic-search" setPosition={setPosition}>Magic Search</Tab>
        <Tab href="/owner/dashboard" setPosition={setPosition}>List Property</Tab>
        <Tab href="/auth/login" setPosition={setPosition}>Login</Tab>

        <Cursor position={position} />
      </ul>
    </nav>
  );
}

const Tab = ({
  children,
  setPosition,
  href,
}: {
  children: React.ReactNode;
  setPosition: any;
  href: string;
}) => {
  const ref = useRef<HTMLLIElement>(null);
  return (
    <li
      ref={ref}
      onMouseEnter={() => {
        if (!ref.current) return;

        const { width } = ref.current.getBoundingClientRect();
        setPosition({
          width,
          opacity: 1,
          left: ref.current.offsetLeft,
        });
      }}
      className="relative z-10 block cursor-pointer"
    >
      <Link 
        href={href}
        className="block px-4 py-2 text-sm font-semibold uppercase tracking-wider text-ink-navy mix-blend-difference transition-colors md:px-5 md:py-2.5"
      >
        {children}
      </Link>
    </li>
  );
};

const Cursor = ({ position }: { position: any }) => {
  return (
    <motion.li
      animate={position}
      className="absolute z-0 h-[calc(100%-8px)] top-1 rounded-full bg-marigold shadow-[0_0_15px_rgba(245,158,11,0.4)]"
      transition={{
        type: "spring",
        stiffness: 400,
        damping: 30
      }}
    />
  );
};
