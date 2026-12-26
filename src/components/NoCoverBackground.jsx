// Shown in place of a cover photo when the user hasn't uploaded one.
// Flat overlapping circles in three shades of the app blue; sizes are relative
// to the container height so it works for both the profile header and the small card.
export default function NoCoverBackground() {
  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden bg-blue-100 dark:bg-blue-900">
      <div className="absolute -right-[10%] -top-[80%] h-[187%] aspect-square rounded-full bg-blue-200 dark:bg-blue-700" />
      <div className="absolute right-[25%] top-[27%] h-[120%] aspect-square rounded-full bg-blue-300/70 dark:bg-blue-600/80" />
      <div className="absolute left-[25%] -top-[40%] h-[80%] aspect-square rounded-full bg-blue-400/40 dark:bg-blue-500/50" />
    </div>
  );
}
