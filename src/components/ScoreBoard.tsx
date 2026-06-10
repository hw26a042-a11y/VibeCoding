/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from "react";
import { Grid } from "../types";
import { Award, Zap, Trophy, TrendingUp } from "lucide-react";

interface ScoreBoardProps {
  score: number;
  highScore: number;
  combo: number;
  maxCombo: number;
  grid: Grid;
}

export function ScoreBoard({ score, highScore, combo, maxCombo, grid }: ScoreBoardProps) {
  // Find highest number on the grid
  const maxBlock = useMemo(() => {
    let max = 0;
    for (let r = 0; r < grid.length; r++) {
      for (let c = 0; c < grid[r].length; c++) {
        const val = grid[r][c];
        if (val !== null && val > max) {
          max = val;
        }
      }
    }
    return max;
  }, [grid]);

  // Calculate progress toward 2048
  const targetProgress = useMemo(() => {
    if (maxBlock === 0) return 0;
    const power = Math.log2(maxBlock);
    return Math.min(Math.round((power / 11) * 100), 100);
  }, [maxBlock]);

  return (
    <div id="score-board-container" className="flex flex-col gap-3 w-full">
      {/* Score Grid */}
      <div className="grid grid-cols-2 gap-3">
        {/* Current Score */}
        <div
          id="score-card"
          className="bg-[#1f212e] p-3 rounded-2xl border border-[#2b2e3e]/75 flex items-center gap-2.5 relative overflow-hidden"
        >
          <div className="p-1.5 bg-indigo-500/10 rounded-lg text-indigo-400">
            <Zap className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[9px] text-[#A0A6BF] font-bold tracking-widest uppercase">SCORE</div>
            <div id="score-text" className="text-base font-bold text-white font-mono leading-none mt-1">
              {score.toLocaleString()}
            </div>
          </div>
        </div>

        {/* High Score */}
        <div
          id="highscore-card"
          className="bg-[#1f212e] p-3 rounded-2xl border border-[#2b2e3e]/75 flex items-center gap-2.5 relative overflow-hidden"
        >
          <div className="p-1.5 bg-amber-500/10 rounded-lg text-amber-400">
            <Trophy className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[9px] text-[#A0A6BF] font-bold tracking-widest uppercase">BEST</div>
            <div id="highscore-text" className="text-base font-bold text-amber-400 font-mono leading-none mt-1">
              {highScore.toLocaleString()}
            </div>
          </div>
        </div>
      </div>

      {/* Combo Box & Stats */}
      <div
        id="combo-stats-card"
        className="bg-[#1f212e] p-3 rounded-2xl border border-[#2b2e3e]/75 flex flex-col gap-2"
      >
        <div className="text-[10px] text-[#A0A6BF] font-bold tracking-widest uppercase flex items-center gap-1.5 border-b border-[#2b2e3e]/40 pb-1.5">
          <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
          STATUS / 状況
        </div>

        {/* Active Combo Multiplier */}
        <div className="flex items-center justify-between py-0.5 text-xs">
          <span className="text-slate-400 text-[11px]">現在コンボ:</span>
          {combo > 1 ? (
            <span className="text-[10px] bg-red-500/20 text-red-400 border border-red-500/30 font-bold px-2 py-0.5 rounded-full flex items-center gap-0.5">
              {combo} COMBO
            </span>
          ) : (
            <span className="text-[11px] text-slate-600 font-mono">-</span>
          )}
        </div>

        {/* Max Combo */}
        <div className="flex items-center justify-between py-0.5 border-t border-[#2b2e3e]/20 text-[11px]">
          <span className="text-slate-400">最大コンボ:</span>
          <span className="font-mono text-slate-200 font-bold">{maxCombo} 連鎖</span>
        </div>

        {/* Max Block Achieved */}
        <div className="flex items-center justify-between py-0.5 border-t border-[#2b2e3e]/20 text-[11px]">
          <span className="text-slate-400">最大ブロック:</span>
          <span className="font-mono text-emerald-400 font-bold">{maxBlock > 0 ? maxBlock : "-"}</span>
        </div>

        {/* Target 2048 Progress Bar */}
        <div className="mt-1 flex flex-col gap-1 border-t border-[#2b2e3e]/20 pt-2">
          <div className="flex justify-between text-[10px] text-[#A0A6BF] font-bold">
            <span>2048 達成度</span>
            <span>{targetProgress}%</span>
          </div>
          <div className="w-full bg-[#171923] h-2 rounded-full overflow-hidden p-[1px] border border-[#2b2e3e]/30">
            <div
              className="bg-gradient-to-r from-cyan-400 via-indigo-500 to-pink-500 h-full rounded-full transition-all duration-500 ease-out"
              style={{ width: `${targetProgress}%` }}
            ></div>
          </div>
        </div>
      </div>
    </div>
  );
}
