/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { Grid, Block } from "../types";
import { getBlockStyle } from "./colorPalette";
import { motion, AnimatePresence } from "motion/react";

interface BoardProps {
  grid: Grid;
  currentBlock: Block | null;
  ghostY: number | null; // Lowest empty row for current block
  isMerging: boolean;
  gameStatus: string;
  onColumnClick?: (colIndex: number) => void;
}

export function Board({ grid, currentBlock, ghostY, isMerging, gameStatus, onColumnClick }: BoardProps) {
  const rowsCount = grid.length;
  const colsCount = grid[0]?.length || 4;
  const [hoveredCol, setHoveredCol] = React.useState<number | null>(null);

  return (
    <div
      id="game-board-wrapper"
      className="relative flex flex-col items-center bg-[#1F222F] p-4 rounded-3xl border-4 border-[#2D313E] shadow-2xl overflow-hidden select-none w-full max-w-[340px]"
    >
      {/* Decorative top border glow */}
      <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 shadow-md"></div>

      {/* Actual 4x6 grid */}
      <div
        id="gaming-grid"
        className="grid grid-cols-4 gap-2.5 w-full aspect-[2/3] bg-[#171923] p-3 rounded-2xl relative border-2 border-[#242938]"
        onMouseLeave={() => setHoveredCol(null)}
      >
        {/* Render Column Guides for better visibility */}
        {Array.from({ length: colsCount }).map((_, c) => {
          const isGuideActive = hoveredCol === c || (currentBlock && currentBlock.x === c);
          return (
            <div
              key={`column-guide-${c}`}
              className={`absolute top-3 bottom-3 pointer-events-none transition-all duration-200 rounded-xl ${
                isGuideActive ? "bg-[#4F46E5]/4 border-x border-[#4F46E5]/10" : "bg-transparent border-x border-transparent"
              }`}
              style={{
                left: `calc(12px + ${c} * ((100% - 54px) / 4 + 10px))`,
                width: `calc((100% - 54px) / 4)`,
              }}
            />
          );
        })}

        {/* Render Cells */}
        {grid.map((rowArr, r) =>
          rowArr.map((cellValue, c) => {
            // Render only locked blocks on the grid here. The active falling block is now rendered
            // as a standalone floating absolute overlay to achieve perfectly smooth sub-pixel gliding.
            const isGhost =
              currentBlock &&
              ghostY !== null &&
              ghostY === r &&
              currentBlock.x === c &&
              ghostY > Math.floor(currentBlock.y);

            const displayValue = cellValue;
            const hasBlock = displayValue !== null;
            const style = hasBlock ? getBlockStyle(displayValue) : null;

            return (
              <div
                key={`cell-${r}-${c}`}
                id={`cell-${r}-${c}`}
                onMouseEnter={() => setHoveredCol(c)}
                onClick={() => onColumnClick && onColumnClick(c)}
                className={`relative bg-[#252834] rounded-xl flex items-center justify-center overflow-hidden aspect-square border border-[#2D313E]/50 transition-all cursor-pointer ${
                  hoveredCol === c ? "border-[#4F46E5]/30 bg-[#2b2f3e]" : ""
                }`}
              >
                {/* Regular Locked Block */}
                {hasBlock && style && (
                  <motion.div
                    key={`${r}-${c}-${displayValue}`}
                    layoutId={`block-${r}-${c}`}
                    initial={{ scale: 0.4, opacity: 0.5 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{
                      type: "spring",
                      stiffness: 150,
                      damping: 18,
                      mass: 0.8
                    }}
                    className={`absolute inset-0.5 rounded-lg flex flex-col items-center justify-center font-sans ${style.bg} ${style.text} ${style.shadow} ${style.border || ""} ${style.glow || ""}`}
                  >
                    <span className="text-xl md:text-2xl font-extrabold tracking-tight drop-shadow-sm leading-none">
                      {displayValue}
                    </span>
                  </motion.div>
                )}

                {/* Ghost Block Preview (where current block will land) */}
                {isGhost && currentBlock && (
                  <div className="absolute inset-0.5 rounded-lg flex items-center justify-center border-2 border-dashed border-[#4F46E5]/40 bg-[#4F46E5]/10 animate-pulse">
                    <span className="text-lg font-bold font-sans text-indigo-300 opacity-80">
                      {currentBlock.value}
                    </span>
                  </div>
                )}

                {/* Subtle row coordinates or matrix design dots if empty */}
                {!hasBlock && !isGhost && (
                  <div className="w-1.5 h-1.5 rounded-full bg-slate-800 opacity-30"></div>
                )}
              </div>
            );
          })
        )}

        {/* Smoothly Floating/Falling Active Block */}
        {currentBlock && (
          <div
            key="smooth-active-block"
            className="absolute z-10 pointer-events-none"
            style={{
              left: `calc(12px + ${currentBlock.x} * ((100% - 54px) / 4 + 10px))`,
              top: `calc(12px + ${currentBlock.y} * ((100% - 74px) / 6 + 10px))`,
              width: `calc((100% - 54px) / 4)`,
              height: `calc((100% - 74px) / 6)`,
              transition: "left 110ms cubic-bezier(0.25, 1, 0.5, 1)",
            }}
          >
            {(() => {
              const style = getBlockStyle(currentBlock.value);
              return (
                <div
                  className={`absolute inset-0.5 rounded-lg flex items-center justify-center font-sans ${style.bg} ${style.text} ${style.shadow} ${style.border || ""} ${style.glow || ""}`}
                >
                  <span className="text-xl md:text-2xl font-extrabold tracking-tight drop-shadow-sm leading-none">
                    {currentBlock.value}
                  </span>
                </div>
              );
            })()}
          </div>
        )}

        {/* Overlay statuses */}
        <AnimatePresence>
          {gameStatus === "START" && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-[#171923]/95 m-3 rounded-2xl flex flex-col items-center justify-center p-6 text-center z-10"
            >
              <div className="w-16 h-16 rounded-full bg-[#4F46E5]/20 flex items-center justify-center text-[#4F46E5] mb-4 border border-[#4F46E5]/30">
                <span className="text-2xl font-extrabold font-sans">1024</span>
              </div>
              <h2 className="text-white text-sm font-bold mb-2">1024 PUZZLE</h2>
              <p className="text-slate-400 text-[10px] mb-4 leading-relaxed">
                4列×6行のフィールドに、数字ブロックを狙ってマージし、2048、さらに上の数字を目指そう！
              </p>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  // Button click event bubble up to App
                  const btn = document.getElementById("start-game-btn");
                  if (btn) btn.click();
                }}
                className="px-6 py-2 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 active:scale-95 text-white font-bold text-xs rounded-xl shadow-lg transition-all"
              >
                スタート
              </button>
            </motion.div>
          )}

          {gameStatus === "GAME_OVER" && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/90 m-3 rounded-2xl flex flex-col items-center justify-center p-6 text-center z-10"
            >
              <div className="text-red-500 font-extrabold text-sm mb-2 tracking-wider">GAME OVER / ゲームオーバー</div>
              <p className="text-slate-400 text-[10px] mb-4">
                ブロックが一番上まで積み上がりました。
              </p>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  const btn = document.getElementById("restart-game-btn");
                  if (btn) btn.click();
                }}
                className="px-6 py-2 bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 active:scale-95 text-white font-bold text-xs rounded-xl shadow-lg transition-all"
              >
                リトライ
              </button>
            </motion.div>
          )}

          {isMerging && (
            <div className="absolute top-3 left-3 right-3 bg-indigo-600/90 py-1.5 px-3 rounded-xl flex items-center justify-center gap-2 border border-indigo-400/30 shadow-md backdrop-blur-xs select-none z-10 animate-pulse">
              <span className="w-2 h-2 bg-pink-500 rounded-full animate-ping"></span>
              <span className="text-[10px] text-white font-extrabold tracking-wide uppercase">
                CHAIN REACTION / 連鎖中...
              </span>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
