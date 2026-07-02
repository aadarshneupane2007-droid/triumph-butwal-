"use client";

import { useState, useEffect } from 'react';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 40) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ease-out py-5 ${
        scrolled
          ? 'glass-nav bg-charcoal-secondary/90 py-4 shadow-2xl border-b border-white/5'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 md:px-12 flex items-center justify-between">
        {/* Left: Brand Identity */}
        <a href="#" className="flex items-center gap-3 group">
          <svg
            className="w-7 h-7 text-white transition-transform duration-700 group-hover:rotate-[360deg]"
            viewBox="0 0 100 100"
            fill="none"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {/* Minimalist shield emblem */}
            <path d="M50 12 L88 72 L12 72 Z" />
            <path d="M50 25 L50 62" strokeWidth="6" />
            <path d="M32 32 L68 32" strokeWidth="6" />
          </svg>
          <span className="font-sans font-bold tracking-[0.3em] text-xs md:text-sm uppercase text-white group-hover:text-triumph-gold transition-colors duration-300">
            Triumph
          </span>
        </a>

        {/* Center: Luxury Editorial Menu */}
        <div className="hidden md:flex items-center gap-8">
          {['Overview', 'Design', 'Engine', 'Technology', 'Specifications', 'Gallery'].map((item) => (
            <a
              key={item}
              href={`#${item.toLowerCase()}`}
              className="text-white/60 hover:text-white text-[10px] md:text-xs uppercase tracking-widest font-semibold transition-colors duration-300 relative py-1 after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[1px] after:bg-triumph-gold after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:duration-300 after:origin-center"
            >
              {item}
            </a>
          ))}
        </div>

        {/* Right: Gold Gradient Outline Button */}
        <div>
          <a
            href="#explore"
            className="relative inline-flex items-center justify-center p-[1px] overflow-hidden text-[10px] md:text-xs font-semibold uppercase tracking-widest text-white rounded-full group bg-gradient-to-br from-triumph-gold to-triumph-bronze hover:text-charcoal hover:from-white hover:to-triumph-gold transition-all duration-500"
          >
            <span className="relative px-4 py-2 transition-all ease-in duration-300 bg-charcoal rounded-full group-hover:bg-opacity-0">
              Explore Scrambler 400 X
            </span>
          </a>
        </div>
      </div>
    </nav>
  );
}
