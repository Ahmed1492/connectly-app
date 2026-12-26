"use client";

import { useTheme } from "@/components/ThemeProvider";
import Icon from "@/components/Icon";

export default function DarkModeToggle() {
  const { dark, toggle } = useTheme();

  return (
    <div className="flex items-center justify-between gap-4 p-3 rounded-xl">
      <div className="flex items-center gap-3">
        <span className="w-9 h-9 rounded-xl bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 flex items-center justify-center flex-shrink-0">
          <Icon name={dark ? "moon" : "sun"} size={18} />
        </span>
        <div id="setting-dark-mode">
          <p className="text-sm font-semibold text-gray-900 dark:text-white">Dark mode</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {dark ? "On: using the dark theme" : "Off: using the light theme"}
          </p>
        </div>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={dark}
        aria-labelledby="setting-dark-mode"
        onClick={toggle}
        className={`w-11 h-6 rounded-full relative transition-colors flex-shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 ${
          dark ? "bg-blue-600" : "bg-gray-300"
        }`}
      >
        <span
          className={`absolute top-0.5 left-0 w-5 h-5 bg-white rounded-full shadow transition-transform ${
            dark ? "translate-x-[22px]" : "translate-x-0.5"
          }`}
        />
      </button>
    </div>
  );
}
