"use client";

import { GitBranch, Globe, Mail, ArrowUp } from "lucide-react";
import { scrollToTarget } from "./SmoothScroll";

const socialLinks = [
  { icon: Globe, href: "https://www.linkedin.com/in/bhargavsinh-dodiya", label: "LinkedIn" },
  { icon: Mail, href: "mailto:bhargavsinhdodiya4@gmail.com", label: "Email" },
];

export default function Footer() {
  return (
    <footer className="border-t border-zinc-900 bg-black">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-zinc-500">
            &copy; {new Date().getFullYear()} Bhargavsinh. All rights reserved.
          </p>

          <div className="flex items-center gap-3">
            {socialLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-lg text-zinc-500 hover:text-white hover:bg-zinc-900 transition-all"
                aria-label={link.label}
              >
                <link.icon size={18} />
              </a>
            ))}
            <button
              onClick={() => scrollToTarget("#hero")}
              className="p-2 rounded-lg text-zinc-500 hover:text-white hover:bg-zinc-900 transition-all"
              aria-label="Scroll to top"
            >
              <ArrowUp size={18} />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
