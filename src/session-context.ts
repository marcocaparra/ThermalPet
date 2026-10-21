import { createContext, useContext, type Dispatch } from "react";
import type { Action, State } from "./domain";
export const SessionContext = createContext<{
  state: State;
  dispatch: Dispatch<Action>;
} | null>(null);
export function useSession() {
  const value = useContext(SessionContext);
  if (!value) throw new Error("Sessão indisponível");
  return value;
}
