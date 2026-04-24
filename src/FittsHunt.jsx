import React, { useState, useEffect, useRef } from 'react';
import './FittsHunt.css';

const PHASES = {
  IDLE: 'idle',
  PLAYING: 'playing',
  SUMMARY: 'summary',
};

const MONSTER_SIZES = {
  SMALL: { width: 50, height: 55 },
  MEDIUM: { width: 80, height: 85 },
  LARGE: { width: 110, height: 120 },
};

const MONSTER_SIZE_OPTIONS = [MONSTER_SIZES.SMALL, MONSTER_SIZES.MEDIUM, MONSTER_SIZES.LARGE];

export default function FittsHunt() {
  const [phase, setPhase] = useState(PHASES.IDLE);
  const [timer, setTimer] = useState(60);
  const [score, setScore] = useState(0);
  const [killTimes, setKillTimes] = useState([]);
  const [monster, setMonster] = useState(null);
  const [monsterAppearTime, setMonsterAppearTime] = useState(null);
  const [monsterFadeOut, setMonsterFadeOut] = useState(false);
  const canvasRef = useRef(null);
  const timerIntervalRef = useRef(null);
  const spawnTimeoutRef = useRef(null);

  // Generate random position within canvas bounds
  const getRandomPosition = (monsterWidth, monsterHeight) => {
    const canvas = canvasRef.current;
    if (!canvas) return { top: 0, left: 0 };

    // Random position between 5% and 80% for top, 5% and 85% for left
    const top = canvas.offsetHeight * (0.05 + Math.random() * 0.75);
    const left = canvas.offsetWidth * (0.05 + Math.random() * 0.80);

    // Ensure monster stays within bounds
    const constrainedTop = Math.min(top, canvas.offsetHeight - monsterHeight);
    const constrainedLeft = Math.min(left, canvas.offsetWidth - monsterWidth);

    return { 
      top: Math.max(constrainedTop, 0), 
      left: Math.max(constrainedLeft, 0) 
    };
  };

  // Get random monster size
  const getRandomSize = () => {
    return MONSTER_SIZE_OPTIONS[Math.floor(Math.random() * MONSTER_SIZE_OPTIONS.length)];
  };

  // Spawn a new monster
  const spawnMonster = () => {
    const size = getRandomSize();
    const position = getRandomPosition(size.width, size.height);

    const newMonster = {
      id: Date.now(),
      ...size,
      ...position,
    };

    setMonster(newMonster);
    setMonsterAppearTime(Date.now());
  };

  // Handle monster kill
  const handleMonsterKill = () => {
    if (!monster || monsterAppearTime === null || monsterFadeOut) return;

    const killTime = (Date.now() - monsterAppearTime) / 1000;
    setKillTimes((prev) => [...prev, killTime]);
    setScore((prev) => prev + 1);
    
    // Trigger fade-out animation
    setMonsterFadeOut(true);

    // Remove monster after animation completes and spawn next one
    spawnTimeoutRef.current = setTimeout(() => {
      setMonster(null);
      setMonsterFadeOut(false);
      
      if (phase === PHASES.PLAYING) {
        spawnMonster();
      }
    }, 400); // Match the CSS transition duration
  };

  // Start game
  const startGame = () => {
    setPhase(PHASES.PLAYING);
    setTimer(60);
    setScore(0);
    setKillTimes([]);
    setMonster(null);
    setMonsterAppearTime(null);
  };

  // Reset game
  const resetGame = () => {
    setPhase(PHASES.IDLE);
    setTimer(60);
    setScore(0);
    setKillTimes([]);
    setMonster(null);
    setMonsterAppearTime(null);
    setMonsterFadeOut(false);
  };

  // Timer effect
  useEffect(() => {
    if (phase !== PHASES.PLAYING) return;

    // Spawn first monster
    spawnMonster();

    // Start timer
    timerIntervalRef.current = setInterval(() => {
      setTimer((prev) => {
        if (prev <= 1) {
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      if (spawnTimeoutRef.current) clearTimeout(spawnTimeoutRef.current);
    };
  }, [phase]);

  // Check if timer reached 0
  useEffect(() => {
    if (phase === PHASES.PLAYING && timer === 0) {
      setMonster(null);
      setPhase(PHASES.SUMMARY);
    }
  }, [timer, phase]);

  // Keyboard listener
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.code === 'Space') {
        e.preventDefault();
        if (phase === PHASES.IDLE) {
          startGame();
        } else if (phase === PHASES.SUMMARY) {
          resetGame();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [phase]);

  // Calculate summary stats
  const avgKillTime = killTimes.length > 0
    ? (killTimes.reduce((a, b) => a + b, 0) / killTimes.length).toFixed(2)
    : '—';
  const bestKillTime = killTimes.length > 0
    ? Math.min(...killTimes).toFixed(2)
    : '—';

  return (
    <div className="fitts-hunt-page">
      <div className="fitts-hunt-container">
        <h1 className="fitts-hunt-title">Fitts Hunt Lab</h1>
        <p className="fitts-hunt-subtitle">
          Move your cursor to hunt monsters before time runs out.
        </p>

        <div className="game-panel">
          <div ref={canvasRef} className="game-canvas">
            {phase === PHASES.IDLE && (
              <div className="idle-overlay">
                Press SPACE or click Start to begin
              </div>
            )}

            {monster && phase === PHASES.PLAYING && (
              <div
                className={`monster ${monsterFadeOut ? 'fade-out' : ''}`}
                style={{
                  width: monster.width,
                  height: monster.height,
                  top: monster.top,
                  left: monster.left,
                }}
                onMouseEnter={handleMonsterKill}
              >
                <div className="monster-eye monster-eye-left" />
                <div className="monster-eye monster-eye-right" />
              </div>
            )}

            {phase === PHASES.SUMMARY && (
              <div className="summary-card">
                <h2 className="summary-title">Session Summary</h2>
                <div className="summary-stats">
                  <p>Monsters Killed: {score}</p>
                  <p>Avg Kill Time: {avgKillTime} sec</p>
                  <p>Best Kill Time: {bestKillTime} sec</p>
                </div>
                <button
                  className="button button-primary"
                  onClick={resetGame}
                >
                  Play Again
                </button>
              </div>
            )}
          </div>

          <div className="game-bottom-bar">
            <span className="timer-text">Timer: {timer}s</span>
            <span className="score-text">Score: {score}</span>
            <button
              className="button button-outline"
              onClick={startGame}
              disabled={phase !== PHASES.IDLE}
            >
              Start
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
