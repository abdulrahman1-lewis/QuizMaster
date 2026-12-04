import { useEffect, useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { ClipLoader } from 'react-spinners';
import { useAuth } from '../../contexts/AuthContext';
import quizRetrievalService from '../../services/quiz/quizRetrievalService';
import flashcardService from '../../services/flashcards/flashcardService';
import {
  RecommendedCard,
  RecommendedSection,
  RecommendedEmpty,
  difficultyColor,
  difficultyLabel,
} from './RecommendedCard';

const viewAllLink = (to, label) => (
  <Link to={to} className="text-sm font-medium text-accent hover:underline">
    {label}
  </Link>
);

const deckTime = (deck) => {
  const raw = deck?.updatedAt || deck?.createdAt || deck?.timestamps?.updatedAt || deck?.timestamps?.createdAt;
  const t = typeof raw === 'object' && raw?._seconds ? raw._seconds * 1000 : new Date(raw).getTime();
  return Number.isFinite(t) ? t : 0;
};

/**
 * Recommended section on the dashboard:
 *  - "Your Flashcards": the user's own decks, most recently updated first (#439)
 *  - "Recommended for You": random public quizzes
 * Both use the same card + grid layout (#492).
 */
const Recommended = ({ limit = 3, flashcardLimit = 3 }) => {
  const { currentUser } = useAuth();
  const [quizzes, setQuizzes] = useState([]);
  const [decks, setDecks] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    let mounted = true;

    async function load() {
      if (!currentUser?.uid) {
        setQuizzes([]);
        setDecks([]);
        setLoading(false);
        return;
      }

      setLoading(true);

      const loadQuizzes = async () => {
        const result = await quizRetrievalService.browseCustomQuizzes({
          privacy: 'public',
          limit: 50,
          currentUserId: currentUser.uid,
          useIndexes: true,
        });
        const normalized = (result?.quizzes || [])
          .map((quiz) => quizRetrievalService.normalizeQuizData(quiz))
          .filter(Boolean);
        return normalized.sort(() => 0.5 - Math.random()).slice(0, limit);
      };

      const loadDecks = async () => {
        const all = await flashcardService.getUserFlashcardDecks(currentUser.uid);
        return (all || [])
          .map((deck) => flashcardService.normalizeDeckData(deck))
          .filter((deck) => deck && deck.isActive !== false)
          .sort((a, b) => deckTime(b) - deckTime(a))
          .slice(0, flashcardLimit);
      };

      // Independent: one failing shouldn't blank the other.
      const [quizResult, deckResult] = await Promise.allSettled([loadQuizzes(), loadDecks()]);
      if (!mounted) return;

      if (quizResult.status === 'rejected') console.error('Error loading recommended quizzes:', quizResult.reason);
      if (deckResult.status === 'rejected') console.error('Error loading flashcard decks:', deckResult.reason);

      setQuizzes(quizResult.status === 'fulfilled' ? quizResult.value : []);
      setDecks(deckResult.status === 'fulfilled' ? deckResult.value : []);
      setLoading(false);
    }

    load();
    return () => { mounted = false; };
  }, [currentUser?.uid, limit, flashcardLimit]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto mt-8 px-4">
        <div className="card p-6 flex items-center gap-4">
          <ClipLoader color="var(--primary-400)" size={28} />
          <div className="text-sm text-secondary">Loading recommendations...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto mt-8 px-4">
      {decks.length > 0 ? (
        <RecommendedSection title="Your Flashcards" action={viewAllLink('/myflashcards', 'View all')}>
          {decks.map((deck) => {
            const id = deck.id || deck.deckId;
            const count = deck.cardCount ?? deck.cards?.length ?? 0;
            return (
              <RecommendedCard
                key={id}
                icon="🗂️"
                badge={difficultyLabel(deck.difficulty)}
                color={difficultyColor(deck.difficulty)}
                title={deck.title || 'Untitled deck'}
                meta={`${count} ${count === 1 ? 'card' : 'cards'}${deck.category ? ` · ${deck.category}` : ''}`}
                actionLabel="Study"
                onAction={() => navigate(`/flashcards/study/${id}`, { state: { from: location.pathname } })}
              />
            );
          })}
        </RecommendedSection>
      ) : (
        <RecommendedEmpty
          title="No flashcard decks yet"
          message="Create a deck to see it here."
          action={viewAllLink('/flashcards', 'Create a deck')}
        />
      )}

      {quizzes.length > 0 ? (
        <RecommendedSection title="Recommended for You" action={viewAllLink('/allcustomquizzes', 'Browse quizzes')}>
          {quizzes.map((quiz) => (
            <RecommendedCard
              key={quiz.id}
              icon="📝"
              badge={difficultyLabel(quiz.difficulty)}
              color={difficultyColor(quiz.difficulty)}
              title={quiz.title}
              meta={`${quiz.numQuestions} questions${quiz.category ? ` · ${quiz.category}` : ''}`}
              actionLabel="Take Quiz"
              onAction={() => navigate(`/quizstarted/${quiz.id}`, { state: { from: location.pathname } })}
            />
          ))}
        </RecommendedSection>
      ) : (
        <div className="mt-8">
          <RecommendedEmpty
            title="No recommended quizzes"
            message="Check back later for personalized quiz recommendations."
          />
        </div>
      )}
    </div>
  );
};

export default Recommended;
