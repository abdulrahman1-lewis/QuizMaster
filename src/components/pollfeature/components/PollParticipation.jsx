/**
 * PollParticipation.jsx (#579)
 *
 * Shows how many people took the poll (voted) compared to how many viewed it.
 * Presentational only: counts come from the poll document (numVoters / numViewers).
 */
export default function PollParticipation({ poll, className = "" }) {
  if (!poll) return null;

  const voters = Number(poll.numVoters) || 0;
  // A voter has necessarily viewed the poll (older polls never recorded views).
  const viewers = Math.max(Number(poll.numViewers) || 0, voters);
  const rate = viewers > 0 ? Math.round((voters / viewers) * 100) : 0;

  return (
    <div
      className={`rounded-xl border border-primary bg-secondary/60 p-3 text-sm ${className}`}
      aria-label="Poll participation"
    >
      <div className="flex items-center justify-between gap-3 font-semibold">
        <span className="text-secondary">
          {voters} of {viewers} {viewers === 1 ? "viewer" : "viewers"} voted
        </span>
        <span className="shrink-0 text-accent">{rate}%</span>
      </div>
      <div
        className="mt-2 h-2 overflow-hidden rounded-full border border-primary bg-primary/50"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={rate}
      >
        <div
          className="h-full rounded-full bg-gradient-to-r from-purple-500 to-blue-500 transition-all duration-300"
          style={{ width: `${rate}%` }}
        />
      </div>
    </div>
  );
}
