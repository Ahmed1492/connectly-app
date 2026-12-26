"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

// Renders children straight into <body>. Use it for full-screen overlays: a parent with
// a CSS transform, filter or animation (e.g. a post card's hover lift) otherwise traps
// `position: fixed` inside that parent, so the overlay only covers the card.
export default function Portal({ children }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted ? createPortal(children, document.body) : null;
}
