// Connectly logo: two linked rings (design "1 · Linked rings").
// Colours come from .logo-ring-a / .logo-ring-b in globals.css so the mark
// switches with dark mode. Works in server and client components.

export function LogoMark({ size = 32, className = "", title }) {
  return (
    <svg
      viewBox="4 4 56 56"
      width={size}
      height={size}
      className={`flex-shrink-0 ${className}`}
      {...(title ? { role: "img", "aria-label": title } : { "aria-hidden": true })}
    >
      <circle className="logo-ring-a" cx="24" cy="32" r="14" fill="none" strokeWidth="7" />
      <circle className="logo-ring-b" cx="40" cy="32" r="14" fill="none" strokeWidth="7" />
      {/* Re-draw the top of the left ring so the rings look looped together */}
      <path className="logo-ring-a" d="M27.6 18.5 A14 14 0 0 1 35.5 24" fill="none" strokeWidth="7" />
    </svg>
  );
}

export default function Logo({ size = 32, showWord = true, wordClassName = "hidden lg:block", textSize = "text-[22px]" }) {
  return (
    <span className="flex items-center gap-2">
      <LogoMark size={size} title={showWord ? undefined : "Connectly"} />
      {showWord && (
        <span className={`${wordClassName} ${textSize} font-bold tracking-[-0.02em] text-gray-900 leading-none`}>
          Connectly
        </span>
      )}
    </span>
  );
}
