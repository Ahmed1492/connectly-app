"use client";
import Link from "next/link";
import React, { useState } from "react";
import { useAuth } from "@clerk/nextjs";
import Icon from "@/components/Icon";

const signedInItems = [
  { href: "/", icon: "home", label: "Home" },
  { href: "/friends", icon: "friends", label: "Friends" },
  { href: "/messages", icon: "message", label: "Messages" },
  { href: "/search", icon: "search", label: "Search" },
  { href: "/stories", icon: "stories", label: "Stories" },
  { href: "/notifications", icon: "bell", label: "Notifications" },
  { href: "/settings", icon: "settings", label: "Settings" },
];

const signedOutItems = [
  { href: "/sign-in", icon: "logIn", label: "Sign in" },
  { href: "/sign-up", icon: "userPlus", label: "Create account" },
];

export default function MobileMenue() {
  const [isOpen, setIsOpen] = useState(false);
  const { isLoaded, isSignedIn } = useAuth();
  if (!isLoaded) return null;
  const items = isSignedIn ? signedInItems : signedOutItems;

  return (
    <div className="md:hidden">
      <button
        className="flex flex-col gap-[5px] cursor-pointer p-1"
        onClick={() => setIsOpen(!isOpen)}
        aria-label={isOpen ? "Close menu" : "Open menu"}
        aria-expanded={isOpen}
      >
        <div className={`w-5 h-0.5 bg-gray-700 rounded-full transition-all duration-300 ${isOpen ? "rotate-45 translate-y-[7px]" : ""}`} />
        <div className={`w-5 h-0.5 bg-gray-700 rounded-full transition-all duration-300 ${isOpen ? "opacity-0 scale-x-0" : ""}`} />
        <div className={`w-5 h-0.5 bg-gray-700 rounded-full transition-all duration-300 ${isOpen ? "-rotate-45 -translate-y-[7px]" : ""}`} />
      </button>

      {isOpen && (
        <div className="absolute left-0 top-16 w-full bg-white/95 backdrop-blur-sm border-b border-gray-100 flex flex-col gap-1 p-4 z-50 animate-slide-up shadow-lg">
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-700 font-medium hover:bg-blue-50 hover:text-blue-600 transition-all duration-200"
            >
              <Icon name={item.icon} size={18} className="text-gray-500" />
              <span>{item.label}</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
