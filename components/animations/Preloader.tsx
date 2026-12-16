interface PreloaderProps {
  revealing: boolean;
  done: boolean;
}

/** Full-screen dot spinner shown while fonts and the portrait cloud load. */
export function Preloader({ revealing, done }: PreloaderProps) {
  if (done) return null;
  return (
    <div
      className="preloader"
      data-revealing={revealing}
      role="status"
      aria-live="polite"
      aria-label="Loading portfolio"
    >
      <div className="preloaderSpinner" aria-hidden="true">
        {Array.from({ length: 8 }).map((_, i) => (
          <span key={i} style={{ transform: `rotate(${i * 45}deg) translateY(-17px)` }} />
        ))}
      </div>
      <span className="sr-only">Loading</span>
    </div>
  );
}
