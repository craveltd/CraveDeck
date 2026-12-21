import {
  createElement,
  useEffect,
  useRef,
  useState,
  type ElementType,
} from "react";

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

type RevealTextProps = {
  text: string;
  as?: ElementType;
  className?: string;
  delay?: number;
  stagger?: number;
};

/**
 * Headline whose words rise into place one after another.
 * Screen readers get the plain text. When the text changes,
 * the words animate in again.
 */
export function RevealText({
  text,
  as = "span",
  className,
  delay = 0.05,
  stagger = 0.06,
}: RevealTextProps) {
  const words = text.split(/\s+/).filter(Boolean);

  return createElement(
    as,
    { className },
    <span className="sr-only">{text}</span>,
    <span aria-hidden="true" key={text}>
      {words.map((word, index) => (
        <span key={index}>
          <span className="crave-reveal-word">
            <span
              style={{
                animationDelay: delay + index * stagger + "s",
              }}
            >
              {word}
            </span>
          </span>
          {index < words.length - 1 ? " " : null}
        </span>
      ))}
    </span>
  );
}

type CountUpProps = {
  value: number;
  duration?: number;
};

/** A whole number that counts up to its value. */
export function CountUp({ value, duration = 900 }: CountUpProps) {
  const reduced = prefersReducedMotion();
  const [shown, setShown] = useState(reduced ? value : 0);
  const current = useRef(reduced ? value : 0);

  useEffect(() => {
    if (prefersReducedMotion()) return;

    const from = current.current;
    const start = performance.now();
    let frame = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const next = Math.round(from + (value - from) * eased);

      current.current = next;
      setShown(next);

      if (progress < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, duration]);

  return <span className="tabular-nums">{reduced ? value : shown}</span>;
}
