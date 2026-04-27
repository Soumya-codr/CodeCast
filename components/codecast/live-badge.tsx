export function LiveBadge({ live = true, label }: { live?: boolean; label?: string }) {
  return (
    <span
      className={
        live
          ? "inline-flex items-center gap-1.5 rounded-md bg-live px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-live-foreground"
          : "inline-flex items-center gap-1.5 rounded-md bg-muted px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground"
      }
    >
      <span className="relative flex h-1.5 w-1.5">
        {live && (
          <span
            className="absolute inline-flex h-full w-full rounded-full bg-live-foreground opacity-75"
            style={{ animation: "codecast-pulse 1.5s ease-in-out infinite" }}
          />
        )}
        <span
          className={
            live
              ? "relative inline-flex h-1.5 w-1.5 rounded-full bg-live-foreground"
              : "relative inline-flex h-1.5 w-1.5 rounded-full bg-muted-foreground"
          }
        />
      </span>
      {label ?? (live ? "Live" : "Offline")}
    </span>
  )
}
