"use client";
import { searchUsers } from "@/lib/actions";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useEffect, useRef, useState } from "react";
import Icon from "@/components/Icon";

const displayName = (u) =>
  u.name && u.surname ? `${u.name} ${u.surname}` : u.name || u.username;

export default function SearchUsers() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(false);
  const [open, setOpen] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [active, setActive] = useState(-1); // highlighted row for arrow keys
  const inputRef = useRef(null);
  const containerRef = useRef(null);
  const requestId = useRef(0);
  const router = useRouter();

  const trimmed = query.trim();

  // Search 250 ms after typing stops; ignore answers to older keystrokes.
  useEffect(() => {
    if (!trimmed) {
      setResults([]);
      setIsLoading(false);
      setError(false);
      return;
    }
    setIsLoading(true);
    setError(false);
    const id = ++requestId.current;
    const timer = setTimeout(async () => {
      try {
        const users = await searchUsers(trimmed);
        if (id === requestId.current) setResults(users);
      } catch (e) {
        console.error(e);
        if (id === requestId.current) setError(true);
      } finally {
        if (id === requestId.current) setIsLoading(false);
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [trimmed]);

  useEffect(() => setActive(-1), [results]);

  useEffect(() => {
    const onClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
        setIsFocused(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const reset = () => {
    setQuery("");
    setResults([]);
    setOpen(false);
    setIsFocused(false);
    inputRef.current?.blur();
  };

  const goToSearchPage = () => {
    if (!trimmed) return;
    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
    reset();
  };

  const shown = results.slice(0, 5);

  const handleKeyDown = (e) => {
    if (e.key === "Escape") {
      reset();
    } else if (e.key === "ArrowDown" && shown.length) {
      e.preventDefault();
      setOpen(true);
      setActive((i) => (i + 1) % shown.length);
    } else if (e.key === "ArrowUp" && shown.length) {
      e.preventDefault();
      setActive((i) => (i <= 0 ? shown.length - 1 : i - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (active >= 0 && shown[active]) {
        router.push(`/profile/${shown[active].username}`);
        reset();
      } else {
        goToSearchPage();
      }
    }
  };

  const showDropdown = open && trimmed.length > 0;

  return (
    <div ref={containerRef} className="relative hidden xl:block">
      <div
        className={`flex items-center gap-2 px-3 h-10 rounded-xl border transition-all duration-200 ${
          isFocused ? "bg-white border-blue-500 w-64" : "bg-gray-100 border-transparent w-48"
        }`}
      >
        <Icon name="search" size={16} className="text-gray-500 flex-shrink-0" />
        <label htmlFor="nav-search" className="sr-only">Search Connectly</label>
        <input
          id="nav-search"
          ref={inputRef}
          value={query}
          className="flex-1 min-w-0 outline-none bg-transparent text-sm text-gray-800 placeholder-gray-500"
          placeholder="Search people…"
          type="text"
          autoComplete="off"
          role="combobox"
          aria-expanded={showDropdown}
          aria-controls="nav-search-results"
          aria-activedescendant={active >= 0 ? `nav-search-${active}` : undefined}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onKeyDown={handleKeyDown}
          onFocus={() => {
            setIsFocused(true);
            setOpen(true);
          }}
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              inputRef.current?.focus();
            }}
            aria-label="Clear search"
            className="flex-shrink-0 w-6 h-6 rounded-md flex items-center justify-center text-gray-500 hover:text-gray-800 hover:bg-gray-100"
          >
            <Icon name="close" size={14} />
          </button>
        )}
      </div>

      {showDropdown && (
        <div
          id="nav-search-results"
          className="absolute top-full mt-2 start-0 bg-white rounded-2xl shadow-xl border border-gray-200 z-50 w-80 overflow-hidden animate-scale-in"
        >
          {isLoading && results.length === 0 ? (
            <div className="p-4 flex flex-col gap-3" aria-label="Searching">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-gray-100 animate-pulse flex-shrink-0" />
                  <div className="flex-1 space-y-1.5">
                    <div className="h-3 bg-gray-100 rounded animate-pulse w-3/4" />
                    <div className="h-2.5 bg-gray-100 rounded animate-pulse w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="p-6 text-center">
              <p className="text-sm font-semibold text-gray-800">Search isn&apos;t working right now</p>
              <p className="text-xs text-gray-500 mt-1">Check your connection and try again.</p>
            </div>
          ) : shown.length > 0 ? (
            <div className="py-1.5" role="listbox" aria-label="People">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider px-4 py-2">People</p>
              {shown.map((user, i) => (
                <Link
                  key={user.id}
                  id={`nav-search-${i}`}
                  role="option"
                  aria-selected={i === active}
                  href={`/profile/${user.username}`}
                  onClick={reset}
                  onMouseEnter={() => setActive(i)}
                  className={`flex items-center gap-3 px-4 py-2.5 transition-colors ${i === active ? "bg-gray-100" : ""}`}
                >
                  <Image
                    src={user.avatar || "/noAvatar.png"}
                    alt=""
                    className="w-9 h-9 object-cover rounded-full flex-shrink-0"
                    width={36}
                    height={36}
                  />
                  <span className="flex flex-col min-w-0">
                    <span className="font-semibold text-sm text-gray-900 truncate">{displayName(user)}</span>
                    <span className="text-xs text-gray-500 truncate">@{user.username}</span>
                  </span>
                </Link>
              ))}
              <button
                type="button"
                onClick={goToSearchPage}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 border-t border-gray-100 text-sm font-semibold text-blue-600 hover:bg-gray-50"
              >
                See all results for &ldquo;{trimmed}&rdquo;
                <Icon name="arrowRight" size={14} className="rtl:rotate-180" />
              </button>
            </div>
          ) : (
            <div className="p-6 text-center">
              <div className="w-11 h-11 mx-auto mb-3 rounded-full bg-gray-100 text-gray-500 flex items-center justify-center">
                <Icon name="userSearch" size={20} />
              </div>
              <p className="text-sm font-semibold text-gray-900">No people match &ldquo;{trimmed}&rdquo;</p>
              <p className="text-xs text-gray-500 mt-1">Try a first name, last name or username.</p>
              <button
                type="button"
                onClick={goToSearchPage}
                className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:underline"
              >
                Search all of Connectly
                <Icon name="arrowRight" size={14} className="rtl:rotate-180" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
