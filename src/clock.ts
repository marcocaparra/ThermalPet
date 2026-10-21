import type { Dispatch } from "react";
import type { Action } from "./domain";
export function attachClock(
  dispatch: Dispatch<Action>,
  active: boolean,
  doc: Pick<
    Document,
    "hidden" | "addEventListener" | "removeEventListener"
  > = document,
) {
  let timer: ReturnType<typeof setInterval> | undefined;
  const sync = () => {
    clearInterval(timer);
    if (!doc.hidden && active)
      timer = setInterval(() => dispatch({ type: "tick" }), 5000);
  };
  sync();
  doc.addEventListener("visibilitychange", sync);
  return () => {
    clearInterval(timer);
    doc.removeEventListener("visibilitychange", sync);
  };
}
