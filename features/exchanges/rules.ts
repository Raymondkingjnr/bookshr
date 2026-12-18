/** True once an accepted swap's due date has passed. */
export const isSwapOverdue = (dueAt: string | null | undefined, now = Date.now()) =>
  !!dueAt && new Date(dueAt).getTime() <= now;
