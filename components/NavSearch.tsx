"use client";

import { useEffect, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import SearchBar from "./SearchBar";

export default function NavSearch() {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function handleEscape(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        aria-label={open ? "Close search" : "Search"}
        onClick={() => setOpen((o) => !o)}
        className="text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100"
      >
        {open ? <X size={20} /> : <Search size={20} />}
      </button>

      {open && (
        <div className="absolute right-0 top-full z-30 mt-3 w-80">
          <SearchBar autoFocus />
        </div>
      )}
    </div>
  );
}
