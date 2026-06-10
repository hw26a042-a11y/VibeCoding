/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type CellValue = number | null;

export type Grid = CellValue[][];

export interface Block {
  x: number; // 0 to 3
  y: number; // 0 to 9 representing the row position (often integer, but can be float during smooth drop)
  value: number; // 2, 4, 8, 16, 32, 64, 128, 256, 512, 1024, 2048
}

export type GameStatus = "START" | "PLAYING" | "MERGING" | "GAME_OVER";
