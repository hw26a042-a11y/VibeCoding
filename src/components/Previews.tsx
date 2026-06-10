/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { getBlockStyle } from "./colorPalette";
import { Sparkles, HelpCircle } from "lucide-react";

interface PreviewsProps {
  nextValue: number;
}

export function Previews({ nextValue }: PreviewsProps) {
  const nextStyle = getBlockStyle(nextValue);

  return (
    <div id="previews-container" className="flex flex-row md:flex-col gap-3 w-full">
      {/* Next Block Card */}
      <div
        id="next-block-card"
        className="flex-1 bg-[#1f212e] p-3 rounded-2xl flex flex-col items-center justify-center border border-[#2b2e3e]/75 relative overflow-hidden group transition-all"
      >
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-400 to-indigo-500"></div>
        <div className="text-[10px] uppercase text-[#A0A6BF] font-bold tracking-widest mb-2">
          NEXT / 次のブロック
        </div>
        <div
          id="next-block-display"
          className="w-14 h-14 rounded-xl flex items-center justify-center transition-transform group-hover:scale-105 duration-200"
        >
          <div
            className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-base select-none ${nextStyle.bg} ${nextStyle.text} ${nextStyle.shadow} ${nextStyle.border || ""} ${nextStyle.glow || ""}`}
          >
            {nextValue}
          </div>
        </div>
      </div>
    </div>
  );
}
