import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  initialState,
  parseBody,
  reducer,
  sampleAt,
  temp,
  patient,
  validateMethod,
  newestFirst,
  displayedDifference,
  persistState,
  restoreState,
  clearPersistedState,
  getGuidanceWindow,
} from "./domain";
import { attachClock } from "./clock";
const now = new Date("2026-10-20T19:00:00-03:00").getTime();
function advance(state: ReturnType<typeof initialState>, ticks: number) {
  for (let i = 0; i < ticks; i++) state = reducer(state, { type: "tick" });
  return state;
}
const storage = new Map<string, string>();
Object.defineProperty(globalThis, "localStorage", {
  configurable: true,
  value: {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => {
      storage.set(key, value);
    },
    removeItem: (key: string) => {
      storage.delete(key);
    },
    clear: () => {
      storage.clear();
    },
  },
});

describe("persistência local e integridade", () => {
  beforeEach(() => localStorage.clear());

  it("salva e restaura a sessão sem duplicar registros, mantendo a sequência de sensores", () => {
    let state = reducer(initialState(now), { type: "select", patientId: "PAC-001" });
    state = reducer(state, { type: "guidance", text: "Orientação persistida" });
    state = reducer(state, { type: "body", reading: { time: now + 30000, value: 38.1, author: patient.responsible, instrument: "Termômetro digital", site: "Retal" } });
    persistState(state);

    const restored = restoreState();
    expect(restored).toEqual(state);
    expect(restored.samples).toHaveLength(state.samples.length);
    expect(restored.events).toHaveLength(state.events.length);
    expect(new Set(restored.events.map((event) => event.id)).size).toBe(restored.events.length);
  });

  it("descarta armazenamento inválido e limpa a sessão persistida após reset", () => {
    localStorage.setItem("thermalpet-demo-v1", "{broken");
    expect(restoreState()).toEqual(initialState(Date.now()));

    const state = reducer(initialState(now), { type: "select", patientId: "PAC-001" });
    persistState(state);
    localStorage.setItem("other", "ok");
    expect(clearPersistedState()).toBe(true);
    expect(localStorage.getItem("other")).toBe("ok");
    expect(restoreState()).toEqual(initialState(Date.now()));
  });

  it("substitui identificações antigas ao recuperar a demonstração", () => {
    const state = initialState(now);
    state.events[0].detail = "Paciente anterior";
    state.events[0].author = "Perfil anterior";
    state.body[0].author = "Perfil anterior";
    state.guidances[0].author = "Perfil anterior";
    persistState(state);
    expect(restoreState(now)).toEqual(initialState(now));
  });

  it("mantém as orientações recentes e remove a duplicação do arquivo expandido", () => {
    const state = reducer(reducer(reducer(initialState(now), { type: "guidance", text: "Primeira" }), { type: "guidance", text: "Segunda" }), { type: "guidance", text: "Terceira" });
    expect(getGuidanceWindow(state.guidances, 3)).toHaveLength(3);
    expect(getGuidanceWindow(state.guidances, 3, 3)).toHaveLength(1);
    expect(new Set(state.guidances.map((g) => g.id)).size).toBe(state.guidances.length);
  });
});

describe("sessão e cadências independentes", () => {
  it("inicia sem seleção, com Mel e três registros periódicos em t=0, 5 e 10 minutos", () => {
    const s = initialState(now);
    expect(s.selectedPatientId).toBeNull();
    expect(patient.id).toBe("PAC-001");
    expect(
      s.events
        .filter((e) => e.origin === "simulacao")
        .map((e) => (e.time - s.start) / 60000),
    ).toEqual([0, 5, 10]);
    expect(s.samples).toHaveLength(145);
  });
  it("atualiza gráfico e relógio em 5s sem criar evento nem alterar a corporal", () => {
    const a = initialState(now),
      b = reducer(a, { type: "tick" });
    expect(b.now).toBe(now + 5000);
    expect(b.samples.at(-1)?.time).toBe(b.now);
    expect(b.body).toBe(a.body);
    expect(b.events).toBe(a.events);
  });
  it("registra apenas ao completar novo período de cinco minutos lógicos", () => {
    const s = initialState(now),
      before = advance(s, 35),
      at = advance(before, 1);
    expect(before.events).toHaveLength(s.events.length);
    expect((at.now - at.start) / 60000).toBe(15);
    expect(at.events).toHaveLength(s.events.length + 1);
    expect(at.events.at(-1)?.time).toBe(at.now);
    expect(at.events.at(-1)?.detail).toContain(temp(at.samples.at(-1)!.s1));
    expect(advance(at, 59).events).toBe(at.events);
    expect(advance(at, 60).events).toHaveLength(at.events.length + 1);
  });
  it("mantém variações pequenas sem a onda curta repetida", () => {
    for (let step = 1; step < 2000; step++) {
      const a = sampleAt(now, step - 1),
        b = sampleAt(now, step);
      for (const key of ["s1", "s2"] as const) {
        expect(b[key]).toBeGreaterThanOrEqual(36.5);
        expect(b[key]).toBeLessThanOrEqual(37.2);
        expect(Math.abs(b[key] - a[key])).toBeLessThanOrEqual(0.031);
      }
    }
    expect(sampleAt(now, 60).s1).not.toBe(sampleAt(now, 120).s1);
  });
  it("pausa preserva a posição até a próxima fronteira de cinco minutos", () => {
    const s = advance(initialState(now), 35),
      p = reducer(s, { type: "toggle" });
    expect(advance(p, 600)).toBe(p);
    const resume = reducer(p, { type: "toggle" }),
      next = advance(resume, 1);
    expect(next.now).toBe(s.now + 5000);
    expect(next.events.filter((e) => e.origin === "simulacao")).toHaveLength(4);
  });
  it("gráfico limitado não descarta registros manuais ou periódicos", () => {
    const s = advance(initialState(now), 500);
    expect(s.samples).toHaveLength(360);
    expect(s.events.some((e) => e.id === "note")).toBe(true);
    expect(s.events.filter((e) => e.origin === "simulacao")).toHaveLength(11);
  });
  it("registros manuais entram imediatamente entre agregações", () => {
    const a = initialState(now),
      b = reducer(a, {
        type: "body",
        reading: {
          time: now,
          value: 37.8,
          author: "Fictício",
          instrument: "Externo",
        },
      }),
      c = reducer(b, { type: "note", text: "Observação", author: "Fictício" });
    expect(c.events).toHaveLength(a.events.length + 2);
    expect(c.body.at(-1)?.value).toBe(37.8);
    expect(c.samples).toBe(a.samples);
    expect(c.step).toBe(a.step);
  });
  it("seleção persiste ao atualizar/pausar e limpar não reinicia sessão", () => {
    const a = reducer(initialState(now), {
        type: "select",
        patientId: "PAC-001",
      }),
      b = advance(a, 4),
      c = reducer(b, { type: "select", patientId: null });
    expect(b.selectedPatientId).toBe("PAC-001");
    expect(c.selectedPatientId).toBeNull();
    expect(c.samples).toBe(b.samples);
    expect(c.events).toBe(b.events);
  });
  it("reset restaura notas, orientação e períodos mantendo a paciente selecionada", () => {
    let s = reducer(initialState(now), {
      type: "select",
      patientId: "PAC-001",
    });
    s = advance(s, 120);
    s = reducer(s, { type: "guidance", text: "Mudança" });
    s = reducer(s, { type: "note", text: "Nota", author: "Fictício" });
    expect(reducer(s, { type: "reset", now })).toEqual({
      ...initialState(now),
      selectedPatientId: "PAC-001",
    });
  });
  it("valida decimal, horário, autor e rejeita valores não numéricos", () => {
    const s = initialState(now),
      t = new Date(now).toISOString();
    expect(parseBody("37,4", t, "Fictício", s.start, now)).toBeNull();
    for (const v of ["", "abc", "Infinity", "0x25"])
      expect(parseBody(v, t, "Fictício", s.start, now)).not.toBeNull();
    expect(
      parseBody("37", new Date(now + 5000).toISOString(), "F", s.start, now),
    ).not.toBeNull();
    expect(parseBody("37", t, " ", s.start, now)).not.toBeNull();
  });
});
describe("relógio centralizado", () => {
  afterEach(() => vi.useRealTimers());
  it("cadência de 5s, suspensão da aba oculta e limpeza sem duplicar timer", () => {
    vi.useFakeTimers();
    const dispatch = vi.fn(),
      doc = new EventTarget() as EventTarget & { hidden: boolean };
    doc.hidden = false;
    const stop = attachClock(dispatch, true, doc as unknown as Document);
    vi.advanceTimersByTime(15000);
    expect(dispatch).toHaveBeenCalledTimes(3);
    doc.hidden = true;
    doc.dispatchEvent(new Event("visibilitychange"));
    vi.advanceTimersByTime(300000);
    expect(dispatch).toHaveBeenCalledTimes(3);
    doc.hidden = false;
    doc.dispatchEvent(new Event("visibilitychange"));
    vi.advanceTimersByTime(5000);
    expect(dispatch).toHaveBeenCalledTimes(4);
    stop();
    const cleanup = attachClock(dispatch, true, doc as unknown as Document);
    vi.advanceTimersByTime(5000);
    expect(dispatch).toHaveBeenCalledTimes(5);
    cleanup();
    vi.advanceTimersByTime(10000);
    expect(dispatch).toHaveBeenCalledTimes(5);
  });
});

it("acrescenta orientações independentes e preserva autor, horário e eventos", () => {
  const initial = initialState(now);
  let s = reducer(initial, { type: "guidance", text: "Primeira orientação" });
  s = reducer(s, { type: "tick" });
  s = reducer(s, { type: "guidance", text: "Segunda orientação" });
  expect(s.guidances).toHaveLength(3);
  expect(s.guidances[0]).toEqual(initial.guidances[0]);
  expect(s.guidances.slice(-2).map((g) => g.text)).toEqual([
    "Primeira orientação",
    "Segunda orientação",
  ]);
  expect(s.guidances.at(-1)?.author).toBe(patient.responsible);
  expect(s.guidances.at(-1)?.time).toBe(now + 5000);
  expect(new Set(s.guidances.map((g) => g.id)).size).toBe(3);
  expect(s.events.at(-1)?.title).toBe("Orientação de continuidade");
});
it("conserva busca e dados ao trocar o contexto de seleção", () => {
  let s = reducer(initialState(now), { type: "search", query: "PAC-001" });
  const events = s.events;
  s = reducer(s, { type: "select", patientId: "PAC-001" });
  s = reducer(s, { type: "select", patientId: null });
  expect(s.patientQuery).toBe("PAC-001");
  expect(s.events).toBe(events);
});
it("registra categoria de observação sem alterar sensores ou aferições", () => {
  const a = initialState(now),
    b = reducer(a, {
      type: "note",
      text: "Registro de passagem",
      author: patient.responsible,
      category: "Passagem de responsabilidade",
    });
  expect(b.events.at(-1)?.title).toBe("Passagem de responsabilidade");
  expect(b.events.at(-1)?.author).toBe(patient.responsible);
  expect(b.samples).toBe(a.samples);
  expect(b.body).toBe(a.body);
});

it("valida instrumento e local sem impor limites clínicos", () => {
  expect(validateMethod("Termômetro digital", "Retal", "")).toBeNull();
  expect(validateMethod("Outro", "Não informado", "")).not.toBeNull();
  expect(
    validateMethod("Outro", "Não informado", "Instrumento externo"),
  ).toBeNull();
  expect(validateMethod("Inválido", "Retal", "")).not.toBeNull();
  expect(validateMethod("Sonda de temperatura", "Inválido", "")).not.toBeNull();
});


describe("auditoria integral de integridade", () => {
  it("retém precisão no gerador, sem quantizar a centésimos", () => {
    const values = Array.from({ length: 360 }, (_, i) => sampleAt(now + i * 5000, i));
    expect(values.every(s => s.s1 !== Math.round(s.s1 * 100) / 100)).toBe(true);
    expect(values.every((s, i) => !i || s.time > values[i-1].time)).toBe(true);
  });
  it("ordena timestamps em vez de priorizar categoria ou inserção, com desempate estável", () => {
    const entries = [{time: 3, id: "a"}, {time: 1, id: "b"}, {time: 3, id: "c"}, {time: 4, id: "d"}];
    expect(newestFirst(entries).map(e => e.id)).toEqual(["d", "a", "c", "b"]);
    expect(entries[0].id).toBe("a");
    let state = initialState(now);
    state = reducer(state, {type: "body", reading: {time: state.start + 1, value: 38, author: patient.responsible, instrument: "Digital"}});
    expect(newestFirst(state.events).at(-1)?.time).toBe(state.start);
    expect(newestFirst(state.events)[0].time).toBe(now - 2 * 60000);
  });
  it("exibe diferencial compatível com valores arredondados dos cartões", () => {
    expect(displayedDifference({time: now, s1: 36.86, s2: 36.78})).toBe(0.1);
    expect(displayedDifference({time: now, s1: 36.84, s2: 36.79})).toBe(0);
    expect(displayedDifference({time: now, s1: 36.7, s2: 36.9})).toBe(0.2);
  });
  it("valida limites de entrada sem interpretação clínica e mantém autoria demonstrativa", () => {
    const s = initialState(now), t = new Date(now).toISOString();
    for (const value of ["19,9", "45,1", "NaN", "37,4abc", "37,4,1", "1e2", "-2"])
      expect(parseBody(value, t, patient.responsible, s.start, now)).not.toBeNull();
    expect(parseBody("20", t, patient.responsible, s.start, now)).toBeNull();
    expect(parseBody("45", t, patient.responsible, s.start, now)).toBeNull();
    expect(s.body.every(b => b.author === patient.responsible)).toBe(true);
    expect(s.guidances.every(g => g.author === patient.responsible)).toBe(true);
  });
});
