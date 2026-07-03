import type { Point } from "./transform";

export interface Photo {
  id: string;
  file: File;
  objectUrl: string;
  image: HTMLImageElement;
  lastModified: number;
  width: number;
  height: number;
}

export interface AlignmentPoints {
  p1: Point;
  p2: Point;
}

export type AlignmentMap = Record<string, AlignmentPoints>;

export const FPS_OPTIONS = [2, 5, 10] as const;
export type Fps = (typeof FPS_OPTIONS)[number];
