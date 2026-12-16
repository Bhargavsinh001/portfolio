import { splitWords } from "@/lib/utils";

interface RiseTextProps {
  text: string;
  className?: string;
  baseDelay?: number;
  step?: number;
}

/**
 * Masked character reveal used for the big year headings and case titles.
 * The visible copy is aria-hidden; screen readers get the plain string.
 */
export function RiseText({ text, className, baseDelay = 0.24, step = 0.032 }: RiseTextProps) {
  let index = 0;
  const words = splitWords(text);
  return (
    <span className={className}>
      <span data-rise aria-hidden="true">
        {words.map((chars, w) => (
          <span className="riseWord" key={w}>
            {chars.map((char, c) => {
              const delay = baseDelay + index * step;
              index++;
              return (
                <span className="riseChar" key={c}>
                  <span style={{ animationDelay: `${delay.toFixed(3)}s` }}>{char}</span>
                </span>
              );
            })}
          </span>
        ))}
      </span>
      <span className="sr-only">{text}</span>
    </span>
  );
}
