export function ScoreRing({ score }: { score: number }) {
  const circumference = 2 * Math.PI * 42;
  return (
    <div className="relative size-28 shrink-0" role="img" aria-label={`Score ${score} percent`}>
      <svg className="size-full -rotate-90" viewBox="0 0 100 100" aria-hidden>
        <circle
          cx="50"
          cy="50"
          r="42"
          fill="none"
          stroke="currentColor"
          strokeWidth="5"
          className="text-border"
        />
        <circle
          cx="50"
          cy="50"
          r="42"
          fill="none"
          stroke="currentColor"
          strokeWidth="5"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - score / 100)}
          className="text-success"
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center font-mono text-2xl font-semibold">
        {score}%
      </span>
    </div>
  );
}
