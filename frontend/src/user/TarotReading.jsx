import { useEffect, useMemo, useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import api from "../services/api";
import "./TarotReading.css";

const CATEGORY_LABELS = {
  personality: "Personality",
  relationships: "Relationships",
  career: "Career",
  finance: "Finance",
  health_and_wellness: "Health & Wellness",
  personal_growth: "Personal Growth",
  life_opportunities: "Life Opportunities",
};

const SUIT_META = {
  wands: {
    icon: "🪄",
    gradient: "linear-gradient(160deg,#A855F7,#3B0764)"
  },

  cups: {
    icon: "☕",
    gradient: "linear-gradient(160deg,#2563EB,#0F172A)"
  },

  swords: {
    icon: "🗡",
    gradient: "linear-gradient(160deg,#64748B,#1E293B)"
  },

  pentacles: {
    icon: "✦",
    gradient: "linear-gradient(160deg,#EAB308,#78350F)"
  },
};

const MAJOR_ICONS = [
  "✦",
  "☽",
  "☼",
  "✧",
  "⚜",
  "❈",
  "✶",
  "✹"
];
const MAJOR_GRADIENT = "linear-gradient(160deg,#A78BFA,#4C1D95)";

function hashStr(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

function getCardVisual(card) {
  if (card.suit && SUIT_META[card.suit]) return SUIT_META[card.suit];
  return {
    icon: MAJOR_ICONS[hashStr(card.card_name) % MAJOR_ICONS.length],
    gradient: MAJOR_GRADIENT,
  };
}

function shuffleOrder(n) {
  const arr = Array.from({ length: n }, (_, i) => i);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr; // arr[cardId] = slotIndex in the fan
}

function fanAngle(index, total) {
  if (total <= 1) return 0;
  const maxAngle = Math.min(26, total * 2.2);
  const angleStep = maxAngle / (total - 1);
  return -maxAngle / 2 + index * angleStep;
}

function visualCountFor(needed) {
  if (needed <= 3) return 11;
  if (needed <= 6) return 13;
  return 15;
}

function CardBackDesign() {
  return (
    <svg viewBox="0 0 70 108" className="tarot-card-back-svg" xmlns="http://www.w3.org/2000/svg">
      <rect x="2" y="2" width="66" height="104" rx="8" className="tarot-back-bg" />
      <rect x="6" y="6" width="58" height="96" rx="5" className="tarot-back-border" />
      <circle cx="35" cy="40" r="12" className="tarot-back-moon-glow" />
      <path
        d="M40 30a12 12 0 1 0 0 20 15 15 0 1 1 0-20z"
        className="tarot-back-moon"
      />
      <g className="tarot-back-stars">
        <path d="M20 62l1.4 3.6L25 67l-3.6 1.4L20 72l-1.4-3.6L15 67l3.6-1.4z" />
        <path d="M50 58l1 2.6L54 62l-2.6 1-1 2.6-1-2.6L47 62l2.6-1.4z" />
        <path d="M35 78l1.2 3L39 82l-2.8 1.2L35 86l-1.2-2.8L31 82l2.8-1z" />
      </g>
      <path
        d="M12 12h6M12 12v6M58 12h-6M58 12v6M12 96h6M12 96v-6M58 96h-6M58 96v-6"
        className="tarot-back-corners"
      />
    </svg>
  );
}

function TarotReading() {
  const user = JSON.parse(localStorage.getItem("user")) || {};

  const [spreads, setSpreads] = useState([]);
  const [selectedSpread, setSelectedSpread] = useState(null);
  const [spreadsLoading, setSpreadsLoading] = useState(true);
  const [error, setError] = useState("");

  // phase: 'select' -> 'intention' -> 'table' -> 'complete'
  const [phase, setPhase] = useState("select");
  const [intention, setIntention] = useState("");
  const [entering, setEntering] = useState(false);

  const [result, setResult] = useState(null);
  const [order, setOrder] = useState([]);
  const [hasShuffled, setHasShuffled] = useState(false);
  const [flipped, setFlipped] = useState({});
  const [revealIndex, setRevealIndex] = useState(0);
  const [spotlightCardId, setSpotlightCardId] = useState(null);

  useEffect(() => {
    const fetchSpreads = async () => {
      try {
        const response = await api.get("/tarot/spreads");
        setSpreads(response.data);
      } catch (err) {
        setError("Could not load tarot spreads. Is the backend running?");
      } finally {
        setSpreadsLoading(false);
      }
    };
    fetchSpreads();
  }, []);

  const selectedSpreadMeta = useMemo(
    () => spreads.find((s) => s.key === selectedSpread) || null,
    [spreads, selectedSpread]
  );

  const visualCount = useMemo(() => {
    if (!selectedSpreadMeta) return 16;
    return visualCountFor(selectedSpreadMeta.card_count);
  }, [selectedSpreadMeta]);

  const goToIntention = () => {
    if (!selectedSpread) {
      setError("Please choose a spread first.");
      return;
    }
    setError("");
    setPhase("intention");
  };

  const handleBeginReading = async () => {
    setEntering(true);
    setError("");

    try {
      const response = await api.post("/tarot/reading", {
        spread_key: selectedSpread,
        email: user.email || null,
        intention: intention.trim() || null,
      });

      setResult(response.data);
      setOrder(shuffleOrder(visualCount));
      setHasShuffled(false);
      setFlipped({});
      setRevealIndex(0);
      setSpotlightCardId(null);
      setPhase("table");
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Something went wrong starting your reading. Please try again."
      );
    } finally {
      setEntering(false);
    }
  };

  const handleShuffle = () => {
    setOrder(shuffleOrder(visualCount));
    setHasShuffled(true);
  };

  const handlePick = (cardId) => {
    if (!hasShuffled) return;
    if (spotlightCardId !== null) return;
    if (flipped[cardId] !== undefined) return;
    if (!result || revealIndex >= result.cards.length) return;

    setFlipped((prev) => ({ ...prev, [cardId]: revealIndex }));
    setSpotlightCardId(cardId);
  };

  const handleCloseSpotlight = () => {
    const nextIndex = revealIndex + 1;
    setRevealIndex(nextIndex);
    setSpotlightCardId(null);

    if (result && nextIndex >= result.cards.length) {
      setPhase("complete");
    }
  };

  const reset = () => {
    setSelectedSpread(null);
    setIntention("");
    setResult(null);
    setOrder([]);
    setHasShuffled(false);
    setFlipped({});
    setRevealIndex(0);
    setSpotlightCardId(null);
    setError("");
    setPhase("select");
  };

  const positionsRemaining = result ? result.cards.length - revealIndex : 0;
  const spotlightData =
    spotlightCardId !== null && result ? result.cards[flipped[spotlightCardId]] : null;

  return (
    <DashboardLayout title="Tarot Reading">
      {phase === "select" && (
        <div className="card tarot-select-card">
          <h2>🔮 Choose a Spread</h2>
          <p>Pick the spread that fits what you want guidance on.</p>

          {spreadsLoading && <p>Loading spreads...</p>}

          <div className="tarot-spread-grid">
            {spreads.map((spread) => (
              <div
                key={spread.key}
                className={`tarot-spread-option ${
                  selectedSpread === spread.key ? "selected" : ""
                }`}
                onClick={() => setSelectedSpread(spread.key)}
              >
                <h3>{spread.name}</h3>
                <p>{spread.description}</p>
                <span className="tarot-card-count">
                  {spread.card_count} card{spread.card_count > 1 ? "s" : ""}
                </span>
              </div>
            ))}
          </div>

          {error && <p className="tarot-error">{error}</p>}

          <button onClick={goToIntention} disabled={spreadsLoading}>
            Continue
          </button>
        </div>
      )}

      {phase === "intention" && (
        <div className="card tarot-intention-card">
          <h2>✨ Set Your Reading Intention</h2>
          <p>
            Before shuffling, tell the cards what you'd like guidance on.
            Good questions are open-ended — for example, "What should I focus
            on in my career?" rather than a yes/no question.
          </p>

          <textarea
            className="tarot-intention-input"
            placeholder="What's on your mind? (optional, but it makes the reading more meaningful)"
            value={intention}
            onChange={(e) => setIntention(e.target.value)}
            rows={3}
          />

          {error && <p className="tarot-error">{error}</p>}

          <div className="tarot-intention-actions">
            <button className="tarot-secondary-btn" onClick={() => setPhase("select")}>
              Back
            </button>
            <button onClick={handleBeginReading} disabled={entering}>
              {entering ? "Shuffling in..." : "Begin the Reading"}
            </button>
          </div>
        </div>
      )}

      {phase === "table" && result && (
        <div className="card tarot-table-card">
          <h2>🔮 {result.spread_name} Reading</h2>

          {!hasShuffled && (
            <p className="tarot-instruction">
              Shuffle the deck, then select {result.cards.length} card
              {result.cards.length > 1 ? "s" : ""}.
            </p>
          )}
          {hasShuffled && positionsRemaining > 0 && (
            <p className="tarot-instruction">
              Select {positionsRemaining} more card
              {positionsRemaining > 1 ? "s" : ""} — next position:{" "}
              <strong>{result.cards[revealIndex]?.position_label}</strong>
            </p>
          )}

          <button
            className="tarot-shuffle-btn"
            onClick={handleShuffle}
            disabled={revealIndex > 0}
          >
            🎴 Shuffle the Tarot Deck
          </button>

          <div className="tarot-position-slots">
            {result.cards.map((posCard, i) => {
              const isFilled = i < revealIndex;
              const isActive = i === revealIndex;

              return (
                <div
                  key={posCard.position_key}
                  className={`tarot-position-slot ${isFilled ? "filled" : ""} ${
                    isActive ? "active" : ""
                  }`}
                >
                  <div
                    className="tarot-position-slot-card"
                    style={
                      isFilled
                        ? { background: getCardVisual(posCard).gradient }
                        : undefined
                    }
                  >
                    {isFilled ? (
                      <span className="tarot-position-slot-icon">
                        {getCardVisual(posCard).icon}
                      </span>
                    ) : (
                      <span className="tarot-position-slot-question">?</span>
                    )}
                  </div>
                  <span className="tarot-position-slot-label">{posCard.position_label}</span>
                </div>
              );
            })}
          </div>

          {hasShuffled && positionsRemaining > 0 && (
            <p className="tarot-tap-hint">👆 Tap a card below to reveal it</p>
          )}

          <div className="tarot-table">
            <div className="tarot-fan-row">
              {order.map((slotIndex, cardId) => {
                const isFlipped = flipped[cardId] !== undefined;
                const angle = fanAngle(slotIndex, visualCount);
                return (
                  <div
                    key={cardId}
                    className="tarot-fan-card-wrap"
                    style={{ transform: `rotate(${angle}deg)` }}
                  >
                    <div
                      className={`tarot-card-flip ${isFlipped ? "flipped" : ""} ${
                        !hasShuffled || spotlightCardId !== null ? "disabled" : ""
                      }`}
                      onClick={() => handlePick(cardId)}
                    >
                      <div className="tarot-card-face tarot-card-back">
                        <CardBackDesign />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {error && <p className="tarot-error">{error}</p>}
        </div>
      )}

      {spotlightData && (
        <div className="tarot-spotlight-backdrop" onClick={handleCloseSpotlight}>
          <div className="tarot-spotlight-content" onClick={(e) => e.stopPropagation()}>
            <div
    className="tarot-spotlight-card"
    style={{ background: getCardVisual(spotlightData).gradient }}
>

    <div
        style={{
            fontSize: "12px",
            color: "#FBBF24",
            letterSpacing: "3px",
            marginBottom: "8px"
        }}
    >
        ✦ TAROT ✦
    </div>

    <span
        className="tarot-spotlight-icon"
        style={{ fontSize: "72px" }}
    >
        {getCardVisual(spotlightData).icon}
    </span>

    <span
        className="tarot-spotlight-card-name"
        style={{
            fontSize: "22px",
            fontWeight: "700",
            letterSpacing: "2px",
            textTransform: "uppercase"
        }}
    >
        {spotlightData.card_name}
    </span>

    <div
        style={{
            color: "#FDE68A",
            marginTop: "6px",
            fontSize: "13px"
        }}
    >
        ✦ Divine Guidance ✦
    </div>

    {spotlightData.reversed && (
        <span className="tarot-spotlight-reversed">
            Reversed
        </span>
    )}

</div>

            <div className="tarot-spotlight-info">
              <span className="tarot-spotlight-position">
                {spotlightData.position_label}
              </span>
              <p>{spotlightData.meaning}</p>
              <button onClick={handleCloseSpotlight}>
                {result && revealIndex + 1 >= result.cards.length
                  ? "See Full Reading"
                  : "Continue"}
              </button>
            </div>
          </div>
        </div>
      )}

      {phase === "complete" && result && (
        <>
          <div className="card tarot-summary-card">
            <h2>🌟 {result.spread_name}</h2>
            <p>{result.summary}</p>

            <div className="tarot-meta">
              <div>
                <span className="label">Confidence</span>
                <span className="value">
                  {Math.round((result.confidence || 0) * 100)}%
                </span>
              </div>
            </div>

            <button onClick={reset}>Draw Another Reading</button>
          </div>

          <div className="card tarot-cards-card">
            <h2>🃏 Your Cards</h2>
            {result.cards.map((c) => (
              <div className="tarot-card-result" key={c.position_key}>
                <div className="tarot-card-header">
                  <strong>{c.position_label}</strong>
                  <span className="tarot-card-name">

    ✦ {c.card_name.toUpperCase()} ✦

    {c.reversed && (
        <span
            style={{
                color:"#F87171",
                fontWeight:"600"
            }}
        >
            {" "}• REVERSED
        </span>
    )}

</span>
                </div>
                <p>{c.meaning}</p>
              </div>
            ))}
          </div>

          {result.insights &&
            Object.entries(CATEGORY_LABELS).map(([key, label]) => (
              <div className="card" key={key}>
                <h2>{label}</h2>
                <p>{result.insights[key]}</p>
              </div>
            ))}
        </>
      )}
    </DashboardLayout>
  );
}

export default TarotReading;