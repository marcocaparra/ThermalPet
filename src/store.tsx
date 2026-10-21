import { useEffect, useReducer, type ReactNode } from "react";
import {
  initialState,
  persistState,
  reducer,
  restoreState,
} from "./domain";
import { SessionContext } from "./session-context";
import { attachClock } from "./clock";
export function SessionProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, () =>
    restoreState(),
  );
  useEffect(() => attachClock(dispatch, state.running), [state.running]);
  useEffect(() => {
    persistState(state);
  }, [state]);
  return (
    <SessionContext.Provider value={{ state, dispatch }}>
      {children}
    </SessionContext.Provider>
  );
}
