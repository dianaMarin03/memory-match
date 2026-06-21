import { useEffect, useState } from "react";

const EMOJIS = ["🐶", "🐱", "🦊", "🐸", "🐼", "🦁", "🐵", "🐰"];

export default function Home() {
  const createDeck = () => {
    return [...EMOJIS, ...EMOJIS]
      .sort(() => Math.random() - 0.5)
      .map((emoji, index) => ({
        id: index,
        emoji,
        flipped: false,
        matched: false,
      }));
  };

  const [cards, setCards] = useState(createDeck());
  const [selected, setSelected] = useState([]);
  const [locked, setLocked] = useState(false);

  const [gameStarted, setGameStarted] = useState(false);
  const [gameWon, setGameWon] = useState(false);
  const [gameLost, setGameLost] = useState(false);

  const [matches, setMatches] = useState(0);
  const [timeLeft, setTimeLeft] = useState(120);

  // RESET GAME
  const resetGame = () => {
    setCards(createDeck());
    setSelected([]);
    setLocked(false);
    setMatches(0);
    setTimeLeft(180);
    setGameWon(false);
    setGameLost(false);
    setGameStarted(false);
  };

  // TIMER
  useEffect(() => {
    if (!gameStarted || gameWon || gameLost) return;

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setGameLost(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [gameStarted, gameWon, gameLost]);

  const formatTime = () => {
    const m = Math.floor(timeLeft / 60);
    const s = timeLeft % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  // CLICK CARD
  const handleClick = (card) => {
    if (
      locked ||
      card.flipped ||
      card.matched ||
      selected.length === 2 ||
      gameWon ||
      gameLost
    )
      return;

    setCards((prev) =>
      prev.map((c) =>
        c.id === card.id ? { ...c, flipped: true } : c
      )
    );

    setSelected((prev) => [...prev, card]);
  };

  // MATCH LOGIC
  useEffect(() => {
    if (selected.length !== 2) return;

    const [a, b] = selected;
    setLocked(true);

    if (a.emoji === b.emoji) {
      setCards((prev) =>
        prev.map((c) =>
          c.emoji === a.emoji
            ? { ...c, matched: true }
            : c
        )
      );

      setMatches((m) => m + 1);
      setSelected([]);
      setLocked(false);
    } else {
      setTimeout(() => {
        setCards((prev) =>
          prev.map((c) =>
            c.id === a.id || c.id === b.id
              ? { ...c, flipped: false }
              : c
          )
        );

        setSelected([]);
        setLocked(false);
      }, 1000);
    }
  }, [selected]);

  // WIN CONDITION (ALL PAIRS)
  useEffect(() => {
    if (matches === 8) {
      setGameWon(true);
    }
  }, [matches]);

  // -------------------------
  // START SCREEN
  // -------------------------
  if (!gameStarted) {
    return (
      <div className="screen">
        <h1>🚀 Memory Match Arcade</h1>
        <p>Find all 8 pairs before time runs out!</p>

        <button
          className="btn"
          onClick={() => setGameStarted(true)}
        >
          START GAME
        </button>

        <style jsx>{styles}</style>
      </div>
    );
  }

  // -------------------------
  // WIN SCREEN
  // -------------------------
  if (gameWon) {
    return (
      <div className="screen">
        <h1>🏆 YOU WIN!</h1>
        <p>Time left: {formatTime()}</p>

        <button className="btn" onClick={resetGame}>
          PLAY AGAIN
        </button>

        <style jsx>{styles}</style>
      </div>
    );
  }

  // -------------------------
  // LOSE SCREEN
  // -------------------------
  if (gameLost) {
    return (
      <div className="screen">
        <h1>💀 GAME OVER</h1>
        <p>You ran out of time!</p>

        <button className="btn" onClick={resetGame}>
          TRY AGAIN
        </button>

        <style jsx>{styles}</style>
      </div>
    );
  }

  // -------------------------
  // GAME SCREEN
  // -------------------------
  return (
    <div className="container">
      <div className="hud">
        <div>⏱️ {formatTime()}</div>
        <div>Pairs: {matches}/8</div>
      </div>

      <div className="grid">
        {cards.map((card) => (
          <div
            key={card.id}
            className={`card ${
              card.flipped || card.matched
                ? "front"
                : "back"
            }`}
            onClick={() => handleClick(card)}
          >
            {(card.flipped || card.matched) &&
              card.emoji}
          </div>
        ))}
      </div>

      <style jsx>{styles}</style>
    </div>
  );
}

// -------------------------
// STYLES
// -------------------------
const styles = `
.container {
  min-height: 100vh;
  background: linear-gradient(135deg, #0f172a, #020617);
  color: white;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 30px;
  font-family: Arial;
}

.hud {
  width: 360px;
  display: flex;
  justify-content: space-between;
  margin-bottom: 20px;
  font-size: 18px;
}

.grid {
  display: grid;
  grid-template-columns: repeat(4, 80px);
  gap: 12px;
}

.card {
  width: 80px;
  height: 80px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 34px;
  cursor: pointer;
  transition: 0.2s;
}

.back {
  background: #334155;
  box-shadow: 0 0 10px #64748b;
}

.front {
  background: #0ea5e9;
  box-shadow: 0 0 15px #38bdf8;
}

.screen {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  background: linear-gradient(135deg, #0f172a, #020617);
  color: white;
  text-align: center;
}

.btn {
  margin-top: 20px;
  padding: 12px 24px;
  font-size: 16px;
  font-weight: bold;
  border: none;
  border-radius: 10px;
  cursor: pointer;
  background: linear-gradient(45deg, #00c6ff, #0072ff);
  color: white;
  box-shadow: 0 0 15px #00c6ff;
}
`;