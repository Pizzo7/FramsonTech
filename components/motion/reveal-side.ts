/** Which side a scroll reveal slides in from. Plain module so server pages can use it. */
export type RevealFrom = "left" | "right" | "up";

/** Alternate sides in a grid: even items from the left, odd from the right. */
export const sideFor = (i: number): RevealFrom => (i % 2 === 0 ? "left" : "right");
