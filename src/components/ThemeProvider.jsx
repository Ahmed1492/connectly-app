"use client";

import { createContext, useContext, useEffect, useState } from "react";

// Theme and font size are per device, saved in localStorage.
// The inline script in layout.tsx applies them before first paint (no flash).
const FONT_SIZES = { small: "14px", medium: "16px", large: "18px" };

const ThemeContext = createContext({
  theme: "light",
  dark: false,
  setTheme: () => {},
  toggle: () => {},
  fontSize: "medium",
  setFontSize: () => {},
});

export function useTheme() {
  return useContext(ThemeContext);
}

export const themeInitScript = `(function(){try{
var t=localStorage.getItem("theme");
if(!t){t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}
if(t==="dark")document.documentElement.classList.add("dark");
var f=localStorage.getItem("fontSize");var s=${JSON.stringify(FONT_SIZES)};
if(f&&s[f])document.documentElement.style.fontSize=s[f];
}catch(e){}})();`;

export default function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState("light");
  const [fontSize, setFontSizeState] = useState("medium");

  // Read the saved choice (not the <html> class) and re-apply it: if React has
  // to re-render the page after a hydration error, it drops the class and
  // font size that themeInitScript set before paint.
  useEffect(() => {
    let t = null;
    let f = null;
    try {
      t = localStorage.getItem("theme");
      f = localStorage.getItem("fontSize");
    } catch {}
    if (t !== "dark" && t !== "light") {
      t = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    }
    setThemeState(t);
    document.documentElement.classList.toggle("dark", t === "dark");
    if (f && FONT_SIZES[f]) {
      setFontSizeState(f);
      document.documentElement.style.fontSize = FONT_SIZES[f];
    }
  }, []);

  const setTheme = (next) => {
    setThemeState(next);
    document.documentElement.classList.toggle("dark", next === "dark");
    localStorage.setItem("theme", next);
  };

  const setFontSize = (next) => {
    if (!FONT_SIZES[next]) return;
    setFontSizeState(next);
    document.documentElement.style.fontSize = FONT_SIZES[next];
    localStorage.setItem("fontSize", next);
  };

  return (
    <ThemeContext.Provider
      value={{
        theme,
        dark: theme === "dark",
        setTheme,
        toggle: () => setTheme(theme === "dark" ? "light" : "dark"),
        fontSize,
        setFontSize,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}
