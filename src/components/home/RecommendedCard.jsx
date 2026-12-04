/**
 * RecommendedCard + RecommendedSection (#439, #492)
 *
 * One shared card layout for quizzes and flashcard decks so both look and
 * behave the same: accent bar, icon + badge, title, meta line, primary action.
 * Sections lay cards out in an even, equal-height grid.
 */

export const difficultyColor = (difficulty) => {
  switch (String(difficulty ?? '').toLowerCase()) {
    case 'easy':
    case '1':
      return 'var(--success, #22c55e)';
    case 'medium':
    case '2':
      return 'var(--warning, #f59e0b)';
    case 'hard':
    case '3':
      return 'var(--error, #ef4444)';
    default:
      return 'var(--primary-400)';
  }
};

export const difficultyLabel = (difficulty) => {
  const d = String(difficulty ?? '').toLowerCase();
  if (d === '1') return 'Easy';
  if (d === '2') return 'Medium';
  if (d === '3') return 'Hard';
  return d ? d.charAt(0).toUpperCase() + d.slice(1) : '';
};

export function RecommendedCard({ icon, badge, color, title, meta, actionLabel, onAction }) {
  const accent = color || 'var(--primary-400)';
  return (
    <div className="rec-card h-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] p-5 flex flex-col transition-all duration-200 hover:shadow-lg hover:border-[var(--primary-400)]">
      <div className="h-1 rounded-full mb-4 w-12" style={{ backgroundColor: accent }} />

      <div className="flex items-center gap-2 mb-2">
        <span className="text-2xl" aria-hidden="true">{icon}</span>
        {badge && (
          <span
            className="text-xs font-semibold px-2 py-0.5 rounded-full"
            style={{ backgroundColor: `color-mix(in srgb, ${accent} 15%, transparent)`, color: accent }}
          >
            {badge}
          </span>
        )}
      </div>

      <h4 className="font-bold text-base mb-1 line-clamp-2 leading-snug min-h-[2.75rem]">{title}</h4>
      <p className="text-xs text-secondary mb-4 line-clamp-1">{meta}</p>

      <button className="btn btn-primary w-full mt-auto" onClick={onAction}>
        {actionLabel}
      </button>
    </div>
  );
}

export function RecommendedSection({ title, action, children }) {
  return (
    <section className="mb-8">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold">{title}</h3>
        {action}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
        {children}
      </div>
    </section>
  );
}

export function RecommendedEmpty({ title, message, action }) {
  return (
    <div className="card p-6 text-center">
      <h3 className="text-lg font-semibold">{title}</h3>
      <p className="text-sm text-secondary mb-3">{message}</p>
      {action}
    </div>
  );
}
