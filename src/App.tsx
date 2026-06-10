/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { Grid, Block, GameStatus, CellValue } from "./types";
import { Board } from "./components/Board";
import { ScoreBoard } from "./components/ScoreBoard";
import { Previews } from "./components/Previews";
import { ControlsInfo } from "./components/ControlsInfo";
import {
  playMove,
  playLand,
  playHold,
  playMerge,
  playGameOver,
  toggleMute,
  getMuteState,
} from "./audio";
import {
  Volume2,
  VolumeX,
  Play,
  RotateCcw,
  Sparkles,
  HelpCircle,
  Clock,
  ExternalLink,
} from "lucide-react";

// Columns and Rows constants
const COLS = 4;
const ROWS = 6;

// Create an empty bottom-up 4x6 grid filled with null
function createEmptyGrid(): Grid {
  return Array.from({ length: ROWS }, () => Array(COLS).fill(null));
}

// Generate an incoming block value (2, 4, 8, 16, 32...) based on current score
function getRandomBlockValue(score: number): number {
  const rand = Math.random();
  // Progression system: higher scores make slightly larger numbers spawn occasionally
  if (score > 15000) {
    if (rand < 0.35) return 2;
    if (rand < 0.65) return 4;
    if (rand < 0.85) return 8;
    if (rand < 0.95) return 16;
    return 32;
  } else if (score > 6000) {
    if (rand < 0.45) return 2;
    if (rand < 0.75) return 4;
    if (rand < 0.92) return 8;
    return 16;
  } else if (score > 1500) {
    if (rand < 0.50) return 2;
    if (rand < 0.82) return 4;
    return 8;
  } else {
    // Early-game: mostly 2s and 4s
    return rand < 0.65 ? 2 : 4;
  }
}

export default function App() {
  // Game state hooks
  const [grid, setGrid] = useState<Grid>(createEmptyGrid());
  const [currentBlock, setCurrentBlock] = useState<Block | null>(null);
  const [nextValue, setNextValue] = useState<number>(2);
  const [score, setScore] = useState<number>(0);
  const [highScore, setHighScore] = useState<number>(0);
  const [gameStatus, setGameStatus] = useState<GameStatus>("START");
  const [combo, setCombo] = useState<number>(0);
  const [maxCombo, setMaxCombo] = useState<number>(0);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isMerging, setIsMerging] = useState<boolean>(false);
  const [showHowToPlay, setShowHowToPlay] = useState<boolean>(true); // Default show for good visual guidance

  // Fall speed is no longer utilized for auto-fall but kept for reference or animations
  const fallSpeed = 800;

  // Keep latest mutable grid and state reference in refs for event listeners and loop intervals
  const gridRef = useRef<Grid>(grid);
  const statusRef = useRef<GameStatus>(gameStatus);
  const blockRef = useRef<Block | null>(currentBlock);
  const isMergingRef = useRef<boolean>(isMerging);
  const nextValueRef = useRef<number>(nextValue);
  const scoreRef = useRef<number>(score);

  useEffect(() => { gridRef.current = grid; }, [grid]);
  useEffect(() => { statusRef.current = gameStatus; }, [gameStatus]);
  useEffect(() => { blockRef.current = currentBlock; }, [currentBlock]);
  useEffect(() => { isMergingRef.current = isMerging; }, [isMerging]);
  useEffect(() => { nextValueRef.current = nextValue; }, [nextValue]);
  useEffect(() => { scoreRef.current = score; }, [score]);

  // Setup Highscore cache
  useEffect(() => {
    const cached = localStorage.getItem("1024_falling_puzzle_highscore");
    if (cached) {
      setHighScore(parseInt(cached, 10));
    }
    setIsMuted(getMuteState());
  }, []);

  // Update highscore cache
  const triggerHighScoreCheck = useCallback((currentScore: number) => {
    setHighScore((prev) => {
      if (currentScore > prev) {
        localStorage.setItem("1024_falling_puzzle_highscore", currentScore.toString());
        return currentScore;
      }
      return prev;
    });
  }, []);

  // Calculate landing target row index (Ghost preview)
  const ghostY = useMemo(() => {
    if (!currentBlock) return null;
    let targetY = Math.floor(currentBlock.y);
    while (targetY + 1 < ROWS && grid[targetY + 1][currentBlock.x] === null) {
      targetY++;
    }
    return targetY;
  }, [currentBlock, grid]);

  // Mute Toggle Controller
  const handleMuteToggle = () => {
    const muted = toggleMute();
    setIsMuted(muted);
  };

  // Sound testing block click handler
  const triggerAudioWakeup = () => {
    playMove();
  };

  // Spawn an active block
  const spawnBlock = useCallback((forcedValue?: number) => {
    const startX = 1 + Math.floor(Math.random() * 2); // spawn in central columns (1 or 2)
    const val = forcedValue !== undefined ? forcedValue : nextValueRef.current;

    // Check if spawn location is occupied
    if (gridRef.current[0][startX] !== null) {
      setGameStatus("GAME_OVER");
      playGameOver();
      return;
    }

    const newBlock: Block = {
      x: startX,
      y: 0,
      value: val,
    };

    // Update state & upcoming next value
    setCurrentBlock(newBlock);
    const newNext = getRandomBlockValue(scoreRef.current);
    setNextValue(newNext);
  }, []);

  // Run Cascading Merges & Gravity Drops
  const runCascade = useCallback(async (initialGrid: Grid, priorityCol: number) => {
    setIsMerging(true);
    let currentGrid = initialGrid.map((row) => [...row]);
    let hasChanges = true;
    let currentComboCount = 0;
    let totalPointsGained = 0;

    while (hasChanges) {
      hasChanges = false;
      const isMergedThisStep = Array.from({ length: ROWS }, () => Array(COLS).fill(false));

      // 1. Scan for matching blocks row by row (from bottom-to-top)
      for (let r = ROWS - 1; r >= 0; r--) {
        // Horizontal check for identical neighboring columns
        for (let c = 0; c < COLS - 1; c++) {
          const val1 = currentGrid[r][c];
          const val2 = currentGrid[r][c + 1];
          if (val1 !== null && val1 === val2 && !isMergedThisStep[r][c] && !isMergedThisStep[r][c + 1]) {
            // Match found! Determine which column absorbs the other based on user's selected/priority column
            if (c === priorityCol) {
              currentGrid[r][c] = val1 * 2;
              currentGrid[r][c + 1] = null;
              isMergedThisStep[r][c] = true;
              isMergedThisStep[r][c + 1] = true;
            } else if (c + 1 === priorityCol) {
              currentGrid[r][c + 1] = val1 * 2;
              currentGrid[r][c] = null;
              isMergedThisStep[r][c + 1] = true;
              isMergedThisStep[r][c] = true;
            } else {
              // Default background merge (absorbs to left column c)
              currentGrid[r][c] = val1 * 2;
              currentGrid[r][c + 1] = null;
              isMergedThisStep[r][c] = true;
              isMergedThisStep[r][c + 1] = true;
            }
            hasChanges = true;
            totalPointsGained += val1 * 2;
          }
        }

        // Vertical check for identical neighboring rows (Upward/Downward)
        for (let c = 0; c < COLS; c++) {
          const val = currentGrid[r][c];
          if (val === null || isMergedThisStep[r][c]) continue;

          // Downward vertical merge
          if (r + 1 < ROWS && currentGrid[r + 1][c] === val && !isMergedThisStep[r + 1][c]) {
            currentGrid[r + 1][c] = val * 2;
            currentGrid[r][c] = null;
            isMergedThisStep[r + 1][c] = true;
            hasChanges = true;
            totalPointsGained += val * 2;
          }
          // Upward vertical merge
          else if (r - 1 >= 0 && currentGrid[r - 1][c] === val && !isMergedThisStep[r - 1][c]) {
            currentGrid[r][c] = val * 2;
            currentGrid[r - 1][c] = null;
            isMergedThisStep[r][c] = true;
            hasChanges = true;
            totalPointsGained += val * 2;
          }
        }
      }

      if (hasChanges) {
        currentComboCount += 1;
        setCombo(currentComboCount);
        setMaxCombo((prev) => Math.max(prev, currentComboCount));

        // Add combo points
        const comboMultiplier = currentComboCount;
        const pts = totalPointsGained * comboMultiplier;
        setScore((prev) => {
          const newScore = prev + pts;
          triggerHighScoreCheck(newScore);
          return newScore;
        });

        // Trigger merge chime audio clip (pentatonic pitches escalating)
        playMerge(currentComboCount);

        // Update grid state to show merged state
        setGrid(currentGrid.map((row) => [...row]));
        // Pause 550ms to let players appreciate the combo fusion!
        await new Promise((resolve) => setTimeout(resolve, 550));

        // 2. Perform gravity flow vertical adjustment
        let gravityMovedAny = false;
        const nextGrid = Array.from({ length: ROWS }, () => Array(COLS).fill(null));

        for (let c = 0; c < COLS; c++) {
          // Extract non-nulls from bottom to top
          const columnValues: number[] = [];
          for (let r = ROWS - 1; r >= 0; r--) {
            if (currentGrid[r][c] !== null) {
              columnValues.push(currentGrid[r][c] as number);
            }
          }
          // Write them back to bottom
          let targetR = ROWS - 1;
          for (const v of columnValues) {
            nextGrid[targetR][c] = v;
            if (currentGrid[targetR][c] !== v) {
              gravityMovedAny = true;
            }
            targetR--;
          }
        }

        if (gravityMovedAny) {
          currentGrid = nextGrid;
          setGrid(currentGrid.map((row) => [...row]));
          // Pause 450ms to let elements fall in gravity cascade animation
          await new Promise((resolve) => setTimeout(resolve, 450));
        }
      }
    }

    // Cascade complete, reset lock flags and resume play
    setIsMerging(false);
    setCombo(0);

    // Spawn a new block
    if (statusRef.current === "PLAYING" || statusRef.current === "MERGING") {
      setGameStatus("PLAYING");
      spawnBlock();
    }
  }, [spawnBlock, triggerHighScoreCheck]);

  // Lock the active block into the grid
  const lockBlock = useCallback((blockValue: number, col: number, rowIdx: number) => {
    setCurrentBlock(null);
    setGrid((prev) => {
      const nextGrid = prev.map((row) => [...row]);
      nextGrid[rowIdx][col] = blockValue;

      // Play soft drop or land sound
      playLand();

      // Trigger cascading merge cycle with current column as priority merging target
      runCascade(nextGrid, col);
      return nextGrid;
    });
  }, [runCascade]);

  // Handle active block sliding down to the bottom as an elegant falling animation
  const animateDropAndLock = useCallback(async (blockVal: number, colX: number, startY: number, targetY: number) => {
    setIsMerging(true);
    isMergingRef.current = true;

    // Play slide audio effect once at the start of drop
    playMove();

    const fps = 30;
    const intervalMs = 1000 / fps; // ~33.3ms
    const duration = 360; // Slower, more visual falling style but slightly accelerated on user feedback
    const steps = Math.max(1, Math.round(duration / intervalMs));
    const increment = (targetY - startY) / steps;

    let currentY = startY;
    for (let step = 0; step < steps; step++) {
      currentY = Math.min(currentY + increment, targetY);
      setCurrentBlock({
        x: colX,
        y: currentY,
        value: blockVal
      });
      await new Promise((resolve) => setTimeout(resolve, intervalMs));
    }

    // Force perfect final target landing coordinates
    setCurrentBlock({
      x: colX,
      y: targetY,
      value: blockVal
    });

    // Brief slide settlement pause
    await new Promise((resolve) => setTimeout(resolve, 40));

    // Lock the block at its target landing row (which triggers land sound and cascading check)
    lockBlock(blockVal, colX, targetY);
  }, [lockBlock]);

  // Handle active block fall down instantly to the bottom with animation
  const dropToBottom = useCallback(() => {
    const block = blockRef.current;
    if (!block || statusRef.current !== "PLAYING" || isMergingRef.current) return;

    const targetLandingRow = ghostY;
    if (targetLandingRow !== null && targetLandingRow >= Math.floor(block.y)) {
      // Drop height score bonus
      const dropHeight = targetLandingRow - Math.floor(block.y);
      setScore((prev) => {
        const bonus = prev + (dropHeight * 2);
        triggerHighScoreCheck(bonus);
        return bonus;
      });

      // Animate descending drop behavior
      animateDropAndLock(block.value, block.x, Math.floor(block.y), targetLandingRow);
    }
  }, [animateDropAndLock, ghostY, triggerHighScoreCheck]);

  // Game Loop interval trigger for block auto-fall removed (as requested: stopped auto-fall)

  // Game Controllers (WASD / Arrows + SPACE Input parsing)
  const handleAction = useCallback((key: string) => {
    const block = blockRef.current;
    if (!block || statusRef.current !== "PLAYING" || isMergingRef.current) return;

    const cleanKey = key.toLowerCase();
    switch (cleanKey) {
      case "a": // Move Left
      case "arrowleft":
        if (block.x - 1 >= 0 && gridRef.current[Math.floor(block.y)][block.x - 1] === null) {
          setCurrentBlock({ ...block, x: block.x - 1 });
          playMove();
        }
        break;

      case "d": // Move Right
      case "arrowright":
        if (block.x + 1 < COLS && gridRef.current[Math.floor(block.y)][block.x + 1] === null) {
          setCurrentBlock({ ...block, x: block.x + 1 });
          playMove();
        }
        break;

      case "s": // Drop
      case "arrowdown":
      case " ": // Space Key
        dropToBottom();
        break;

      default:
        break;
    }
  }, [dropToBottom]);

  // Handle column level click (similar to mobile instant drop)
  const handleColumnClick = useCallback((colIndex: number) => {
    const block = blockRef.current;
    if (!block || statusRef.current !== "PLAYING" || isMergingRef.current) return;

    // Check if column is already topped out
    if (gridRef.current[0][colIndex] !== null && colIndex !== block.x) {
      return; 
    }

    // Instantly snap to top of the selected column & slide down
    const currentY = 0;
    if (gridRef.current[currentY][colIndex] === null) {
      // Find drop target row
      let targetY = currentY;
      while (targetY + 1 < ROWS && gridRef.current[targetY + 1][colIndex] === null) {
        targetY++;
      }

      if (targetY >= currentY) {
        // Apply drop score points
        const dropHeight = targetY - currentY;
        setScore((prev) => {
          const bonus = prev + (dropHeight * 2);
          triggerHighScoreCheck(bonus);
          return bonus;
        });

        // Trigger slide/fall animation down into the selected column!
        animateDropAndLock(block.value, colIndex, currentY, targetY);
      }
    }
  }, [animateDropAndLock, triggerHighScoreCheck]);

  // Bind keyboard listeners
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent browser default scroll behaviors for game keys
      if (["a", "d", "s", "arrowleft", "arrowright", "arrowdown", " "].includes(e.key.toLowerCase())) {
        e.preventDefault();
      }
      handleAction(e.key);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [handleAction]);

  // Kickstart & Initialize game elements
  const startGame = () => {
    setGrid(createEmptyGrid());
    setCurrentBlock(null);
    setScore(0);
    setCombo(0);
    setMaxCombo(0);
    setIsMerging(false);
    setGameStatus("PLAYING");

    // Pre-roll a random next number
    const initialNext = getRandomBlockValue(0);
    setNextValue(initialNext);

    // Give a brief frame for state propagation, then spawn
    setTimeout(() => {
      // Spawn block
      const initialValue = getRandomBlockValue(0);
      const startX = 1 + Math.floor(Math.random() * 2);
      setCurrentBlock({
        x: startX,
        y: 0,
        value: initialValue,
      });
    }, 50);
  };

  return (
    <div
      id="app-root"
      className="min-h-screen bg-[#11131C] text-[#E2E8F0] flex flex-col items-center justify-center p-4 md:p-6 select-none font-sans"
      onClick={triggerAudioWakeup} // Ensure user interaction to allow WebAudio context activation
    >
      {/* 16:9 Flat Console Interface */}
      <div
        id="console-16-9"
        className="w-full max-w-5xl md:aspect-[16/9] bg-[#191B26] rounded-3xl border-2 border-[#262A3B] shadow-2xl p-5 md:p-6 flex flex-col justify-between overflow-hidden relative"
      >
        {/* Subtle accent glow strip */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#00ffff] via-[#6366f1] to-[#f472b6]"></div>

        {/* Compact Header */}
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#252838]">
          <div className="flex items-center gap-2">
            <span className="bg-gradient-to-tr from-cyan-500 to-indigo-600 text-slate-950 font-black px-3 py-1 rounded-lg text-xs tracking-wider uppercase">
              1024 MERGE
            </span>
            <span className="text-[10px] text-slate-400 font-mono hidden sm:inline tracking-widest">• 16:9 FLAT MINI</span>
          </div>

          <div className="flex items-center gap-2">
            {/* Sound Mute Button */}
            <button
              onClick={handleMuteToggle}
              className={`p-2 rounded-xl transition-all border ${
                isMuted
                  ? "bg-red-950/10 text-red-400 border-red-900/30"
                  : "bg-[#252834] text-slate-300 border-[#2D313E] hover:bg-[#32374B]"
              }`}
              title={isMuted ? "ON" : "OFF"}
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>

            {/* Restart/Start Toggle */}
            {gameStatus === "PLAYING" ? (
              <button
                id="restart-game-btn"
                onClick={startGame}
                className="px-3.5 py-1.5 rounded-xl bg-[#2D313E] hover:bg-[#3D4357] text-white text-xs font-bold transition-all"
              >
                <span>リセット</span>
              </button>
            ) : (
              <button
                id="start-game-btn"
                onClick={startGame}
                className="px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-all animate-pulse"
              >
                <span>スタート</span>
              </button>
            )}
          </div>
        </div>

        {/* Grid System inside 16:9 context */}
        <div id="inner-console-grid" className="grid grid-cols-1 md:grid-cols-12 gap-5 flex-1 items-stretch">
          {/* Left Panel (cols: 3): Previews & Quick Tip */}
          <div className="md:col-span-3 flex md:flex-col gap-3 justify-between">
            <Previews nextValue={nextValue} />
            <div className="bg-[#1C1E2A] p-3.5 rounded-2xl border border-[#2D313E]/50 flex-1 flex flex-col justify-center text-[10px] text-slate-400 leading-relaxed max-md:hidden">
              <span className="text-amber-400 font-bold block mb-1">💡 POINT</span>
              時間の経過でブロックは自動で落ちてきません。落としたい列を直接タッチするか、キーボードで左右に動かして落としましょう！
            </div>
          </div>

          {/* Center Column (cols: 5): Board */}
          <div className="md:col-span-5 flex items-center justify-center">
            <Board
              grid={grid}
              currentBlock={currentBlock}
              ghostY={ghostY}
              isMerging={isMerging}
              gameStatus={gameStatus}
              onColumnClick={handleColumnClick}
            />
          </div>

          {/* Right Column (cols: 4): Score and Controller UI */}
          <div className="md:col-span-4 flex flex-col justify-between gap-4">
            <ScoreBoard
              score={score}
              highScore={highScore}
              combo={combo}
              maxCombo={maxCombo}
              grid={grid}
            />
            <ControlsInfo onControlPress={handleAction} />
          </div>
        </div>

        {/* Footer info line */}
        <div className="mt-4 pt-2 border-t border-[#252838] flex justify-between items-center text-[9px] text-[#A0A6BF]/75 font-mono">
          <span>COLS: 4 / ROWS: 6 • NO AUTO FLOW</span>
          <span>16:9 RATIO FLAT INTERFACE</span>
        </div>
      </div>
    </div>
  );
}
