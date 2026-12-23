/** 24 replies with a quality score from a pretend judge and a human label. Lower scores look worse. */
export const scored: { id: number; score: number; bad: boolean }[] = [
  [6, 1], [12, 1], [17, 1], [23, 1], [29, 0], [33, 1], [38, 1], [42, 0], [46, 1], [50, 0], [54, 1], [57, 0],
  [61, 0], [64, 1], [68, 0], [71, 0], [75, 0], [78, 1], [81, 0], [84, 0], [88, 0], [91, 0], [94, 0], [97, 0],
].map(([score, bad], i) => ({ id: i + 1, score, bad: !!bad }));
