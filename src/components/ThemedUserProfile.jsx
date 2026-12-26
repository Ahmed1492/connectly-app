"use client";

import { UserProfile } from "@clerk/nextjs";
import { useTheme } from "@/components/ThemeProvider";

// Clerk's profile card doesn't see the site's .dark classes, so pass it
// matching colours through its appearance API.
const DARK = {
  variables: {
    colorBackground: "#1e293b",
    colorInputBackground: "#263348",
    colorText: "#f1f5f9",
    colorTextSecondary: "#cbd5e1",
    colorInputText: "#f1f5f9",
    colorPrimary: "#3b82f6",
    colorNeutral: "#f1f5f9",
  },
};
const LIGHT = { variables: { colorPrimary: "#2563eb" } };

export default function ThemedUserProfile(props) {
  const { dark } = useTheme();
  return <UserProfile {...props} appearance={dark ? DARK : LIGHT} />;
}
