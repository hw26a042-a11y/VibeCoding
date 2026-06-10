/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { ArrowLeft, ArrowRight, ChevronDown } from "lucide-react";

interface ControlsInfoProps {
  onControlPress: (key: string) => void;
  isPaused?: boolean;
}

export function ControlsInfo({ onControlPress, isPaused = false }: ControlsInfoProps) {
  return (
    <div id="controls-info-container" className="flex flex-col gap-2 w-full">
      {/* On-Screen Touch / Click Controller */}
      <div className="bg-[#1f212e] p-3 rounded-2xl border border-[#2b2e3e]/75 flex flex-col items-center gap-2">
        {/* Simple Left and Right buttons for easy taps */}
        <div className="flex items-center justify-center gap-2 w-full">
          <button
            onClick={() => onControlPress("a")}
            className="flex-1 py-2.5 rounded-xl bg-[#2D313E] hover:bg-[#383D4E] active:scale-95 text-slate-200 border border-[#383D4E]/30 text-xs transition-all font-bold flex items-center justify-center gap-1.5 cursor-pointer touch-manipulation"
            title="Move Left"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>左に移動</span>
          </button>

          <button
            onClick={() => onControlPress("d")}
            className="flex-1 py-2.5 rounded-xl bg-[#2D313E] hover:bg-[#383D4E] active:scale-95 text-slate-200 border border-[#383D4E]/30 text-xs transition-all font-bold flex items-center justify-center gap-1.5 cursor-pointer touch-manipulation"
            title="Move Right"
          >
            <span>右に移動</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Big drop space button */}
        <button
          onClick={() => onControlPress(" ")}
          className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-extrabold text-xs uppercase flex items-center justify-center gap-1.5 transition-all cursor-pointer touch-manipulation shadow-md"
        >
          <ChevronDown className="w-4 h-4" />
          <span>落とす</span>
        </button>
      </div>
    </div>
  );
}
