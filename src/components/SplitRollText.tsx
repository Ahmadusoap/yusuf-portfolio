interface SplitRollTextProps {
  text: string;
  className?: string;
}

/**
 * Dual-layer vertical "split-roll" hover text animation for single-line labels.
 */
export function SplitRollText({ text, className = '' }: SplitRollTextProps) {
  return (
    <span className={`split-roll ${className}`}>
      <span className="split-roll-primary">{text}</span>
      <span className="split-roll-clone" aria-hidden="true">
        {text}
      </span>
    </span>
  );
}

/**
 * Word-level vertical split-roll hover animation that wraps naturally across multiple lines
 * at any viewport width without clipping line wraps.
 */
export function SplitRollWords({ text, className = '' }: SplitRollTextProps) {
  const words = text.split(' ').filter(Boolean);
  return (
    <span className={className}>
      {words.map((word, i) => (
        <span key={`${word}-${i}`} className="mr-[0.26em] inline-block last:mr-0">
          <span className="split-roll">
            <span className="split-roll-primary">{word}</span>
            <span className="split-roll-clone" aria-hidden="true">
              {word}
            </span>
          </span>
        </span>
      ))}
    </span>
  );
}
