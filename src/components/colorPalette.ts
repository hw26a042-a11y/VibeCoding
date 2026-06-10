/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface BlockStyle {
  bg: string;
  text: string;
  shadow: string;
  border?: string;
  glow?: string;
}

export function getBlockStyle(value: number): BlockStyle {
  switch (value) {
    case 2:
      return {
        bg: "bg-[#ECE4DB]",
        text: "text-[#766E65]",
        shadow: "shadow-sm",
        border: "border border-[#D1C7BD]",
      };
    case 4:
      return {
        bg: "bg-[#EFE0C9]",
        text: "text-[#766E65]",
        shadow: "shadow-sm",
        border: "border border-[#DBC19D]",
      };
    case 8:
      return {
        bg: "bg-[#F3AF76]",
        text: "text-white",
        shadow: "shadow-md shadow-orange-500/10",
      };
    case 16:
      return {
        bg: "bg-[#F59560]",
        text: "text-white",
        shadow: "shadow-md shadow-orange-600/10",
      };
    case 32:
      return {
        bg: "bg-[#F77C5E]",
        text: "text-white",
        shadow: "shadow-md shadow-red-500/15",
      };
    case 64:
      return {
        bg: "bg-[#F55E3F]",
        text: "text-white",
        shadow: "shadow-md shadow-red-600/20",
      };
    case 128:
      return {
        bg: "bg-[#ECCF74]",
        text: "text-white font-bold",
        shadow: "shadow-md shadow-[#ECCF74]/25",
        glow: "ring-2 ring-[#ECCF74]/50",
      };
    case 256:
      return {
        bg: "bg-[#ECCB62]",
        text: "text-white font-bold",
        shadow: "shadow-md shadow-[#ECCB62]/25",
        glow: "ring-2 ring-[#ECCB62]/50",
      };
    case 512:
      return {
        bg: "bg-[#EBC74F]",
        text: "text-white font-bold",
        shadow: "shadow-md shadow-[#EBC74F]/25",
        glow: "ring-2 ring-[#EBC74F]/50",
      };
    case 1024:
      return {
        bg: "bg-[#EBC43B]",
        text: "text-white font-extrabold",
        shadow: "shadow-lg shadow-[#EBC43B]/35",
        glow: "ring-4 ring-[#EBC43B]/60",
      };
    case 2048:
      return {
        bg: "bg-[#ECC12E]",
        text: "text-white font-extrabold animate-pulse",
        shadow: "shadow-lg shadow-[#ECC12E]/55",
        glow: "ring-4 ring-[#ECC12E]/80 border-2 border-white",
      };
    default:
      if (value > 2048) {
        return {
          bg: "bg-[#2A3E4E]",
          text: "text-white font-black",
          shadow: "shadow-xl shadow-[#2A3E4E]/50",
          glow: "ring-4 ring-[#2A3E4E]/90 border border-[#ECC12E]",
        };
      }
      return {
        bg: "bg-slate-200",
        text: "text-slate-800",
        shadow: "shadow-none",
      };
  }
}
