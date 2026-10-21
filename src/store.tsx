import { useEffect, useReducer, type ReactNode } from "react";
import { initialState, reducer } from "./domain";
import { SessionContext } from "./session-context";
import { attachClock } from "./clock";
export function SessionProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, () =>
    initialState(),
  );
  useEffect(() => attachClock(dispatch, state.running), [state.running]);
  return (
    <SessionContext.Provider value={{ state, dispatch }}>
      {children}
    </SessionContext.Provider>
  );
}
