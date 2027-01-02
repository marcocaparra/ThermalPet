export const patient = {
  id: "PAC-001",
  recordId: "PAC-001",
  name: "Mel",
  species: "Canina",
  breed: "Golden retriever",
  sex: "Fêmea",
  age: "4 anos",
  weight: "27,4 kg",
  procedure: "Castração programada",
  stage: "Recuperação anestésica",
  blanketId: "MANTA-001",
  responsible: "Equipe demo",
  observation:
    "Acompanhamento registrado pela equipe; próxima aferição corporal conforme protocolo definido pelo responsável.",
} as const;
const sessionLabel = `${patient.name} · MANTA-001`;
export const storageKey = "thermalpet-demo-v1";
export type Sample = { time: number; s1: number; s2: number };
export type SessionEvent = {
  id: string;
  time: number;
  origin: "simulacao" | "manual" | "cenario";
  title: string;
  detail: string;
  author?: string;
};
export type BodyReading = {
  time: number;
  value: number;
  author: string;
  instrument: string;
  site?: string;
};
export type Guidance = {
  id: string;
  time: number;
  text: string;
  author: string;
};
export type NoteCategory =
  | "Observação geral"
  | "Intervenção"
  | "Alteração de acompanhamento"
  | "Passagem de responsabilidade";
export type State = {
  selectedPatientId: "PAC-001" | null;
  patientQuery: string;
  start: number;
  now: number;
  step: number;
  running: boolean;
  samples: Sample[];
  body: BodyReading[];
  events: SessionEvent[];
  guidances: Guidance[];
};
export type Action =
  | { type: "search"; query: string }
  | { type: "tick" }
  | { type: "toggle" }
  | { type: "reset"; now: number }
  | { type: "select"; patientId: "PAC-001" | null }
  | { type: "body"; reading: BodyReading }
  | { type: "note"; text: string; author: string; category?: NoteCategory }
  | { type: "guidance"; text: string };
const timeZone = "America/Sao_Paulo";
function getTimeZoneOffsetMinutesAt(timestamp: number): number {
  const date = new Date(timestamp);
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
  const parts = formatter.formatToParts(date);
  const values = Object.fromEntries(
    parts.filter((part) => part.type !== "literal").map((part) => [part.type, part.value]),
  );
  const zoneDate = Date.UTC(
    Number(values.year),
    Number(values.month) - 1,
    Number(values.day),
    Number(values.hour),
    Number(values.minute),
    Number(values.second),
  );
  return (zoneDate - timestamp) / 60000;
}
export function toDateTimeLocalInput(value: number): string {
  const formatter = new Intl.DateTimeFormat("sv-SE", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
  return formatter.format(value).replace(" ", "T");
}
export function fromDateTimeLocalInput(value: string): number {
  if (value.endsWith("Z") || /[+-]\d{2}:\d{2}$/.test(value)) {
    return new Date(value).getTime();
  }
  const [date, timePartRaw] = value.split("T");
  if (!date || !timePartRaw) return Number.NaN;
  const timePart = timePartRaw.replace(/\.\d+$/, "");
  const [year, month, day] = date.split("-").map(Number);
  const [hour, minute, second = 0] = timePart.split(":").map(Number);
  const ms = Date.UTC(year, month - 1, day, hour, minute, second);
  return ms - getTimeZoneOffsetMinutesAt(ms) * 60000;
}
export function getGuidanceWindow(
  guidances: Guidance[],
  limit?: number,
  start = 0,
): Guidance[] {
  return newestFirst(guidances).slice(start, limit === undefined ? undefined : start + limit);
}
// A deterministic sum of long, non-commensurate oscillations keeps drift smooth
// without short repeating cycles. Keep full precision until formatting labels.
export function sampleAt(time: number, step: number): Sample {
  return {
    time,
    s1: (
      36.88 +
        0.105 * Math.sin(step / 22) +
        0.065 * Math.sin(step / 53 + 0.8) +
        0.025 * Math.sin(step / 9.3)
    ),
    s2: (
      36.75 +
        0.09 * Math.sin(step / 29 + 1.1) +
        0.055 * Math.sin(step / 61) +
        0.022 * Math.sin(step / 11.7 + 0.7)
    ),
  };
}
function periodicEvent(start: number, step: number): SessionEvent {
  const sample = sampleAt(start + step * 5000, step);
  return {
    id: `periodic-${step}`,
    time: sample.time,
    origin: "simulacao",
    title: "Leitura automática",
    detail: `Sensor 1: ${temp(sample.s1)} · Sensor 2: ${temp(sample.s2)}`,
  };
}

export function initialState(now = Date.now()): State {
  now = Math.floor(now / 1000) * 1000;
  const start = now - 12 * 60000;
  return {
    selectedPatientId: null,
    patientQuery: "",
    start,
    now,
    step: 144,
    running: true,
    samples: Array.from({ length: 145 }, (_, i) =>
      sampleAt(start + i * 5000, i),
    ),
    body: [
      {
        time: now - 4 * 60000,
        value: 37.4,
        author: patient.responsible,
        instrument: "Termômetro digital",
        site: "Retal",
      },
    ],
    guidances: [
      {
        id: "guidance-start",
        time: now - 2 * 60000,
        text: "Consultar a última aferição corporal e as observações antes de assumir o acompanhamento. Registrar novas aferições com horário e instrumento utilizado.",
        author: patient.responsible,
      },
    ],
    events: [
      {
        id: "start",
        time: start,
        origin: "cenario",
        title: "Sessão iniciada",
        detail: sessionLabel,
        author: patient.responsible,
      },
      periodicEvent(start, 0),
      {
        id: "setting",
        time: start + 60000,
        origin: "cenario",
        title: "Configuração alterada",
        detail: "37,0 °C · configuração ilustrativa, sem recomendação clínica.",
      },
      periodicEvent(start, 60),
      {
        id: "body",
        time: now - 4 * 60000,
        origin: "manual",
        title: "Aferição corporal",
        detail: "37,4 °C · Termômetro digital · Retal",
        author: patient.responsible,
      },
      periodicEvent(start, 120),
      {
        id: "note",
        time: now - 2 * 60000,
        origin: "manual",
        title: "Observação geral",
        detail: patient.observation,
        author: patient.responsible,
      },
    ],
  };
}
export function reducer(state: State, action: Action): State {
  const event = (
    origin: SessionEvent["origin"],
    title: string,
    detail: string,
    author?: string,
  ): SessionEvent => ({
    id: `event-${state.events.length}-${state.now}`,
    time: state.now,
    origin,
    title,
    detail,
    author,
  });
  const append = (entry: SessionEvent) => [...state.events, entry].slice(-1000);
  switch (action.type) {
    case "search":
      return { ...state, patientQuery: action.query };
    case "select":
      return { ...state, selectedPatientId: action.patientId };
    case "tick": {
      if (!state.running) return state;
      const now = state.now + 5000,
        step = state.step + 1;
      return {
        ...state,
        now,
        step,
        samples: [...state.samples, sampleAt(now, step)].slice(-360),
        events:
          step % 60 === 0
            ? append(periodicEvent(state.start, step))
            : state.events,
      };
    }
    case "toggle":
      return {
        ...state,
        running: !state.running,
        events: append(
          event(
            "cenario",
            state.running ? "Simulação pausada" : "Cenário retomado",
            "Ação de apresentação; sem comando de hardware.",
          ),
        ),
      };
    case "reset":
      return {
        ...initialState(action.now),
        selectedPatientId: state.selectedPatientId,
        patientQuery: state.patientQuery,
      };
    case "body":
      return {
        ...state,
        body: [...state.body, action.reading]
          .sort((a, b) => a.time - b.time)
          .slice(-200),
        events: append({
          ...event(
            "manual",
            "Aferição corporal",
            `${temp(action.reading.value)} · ${action.reading.instrument}${action.reading.site ? ` · ${action.reading.site}` : ""}`,
            action.reading.author,
          ),
          time: action.reading.time,
        }),
      };
    case "note":
      return {
        ...state,
        events: append(
          event(
            "manual",
            action.category || "Observação geral",
            action.text,
            action.author,
          ),
        ),
      };
    case "guidance": {
      const record = {
        id: `guidance-${state.guidances.length}-${state.now}`,
        time: state.now,
        text: action.text,
        author: patient.responsible,
      };
      return {
        ...state,
        guidances: [...state.guidances, record].slice(-200),
        events: append(
          event(
            "manual",
            "Orientação de continuidade",
            action.text,
            patient.responsible,
          ),
        ),
      };
    }
  }
}
export const temp = (value: number) =>
  `${value.toFixed(1).replace(".", ",")} °C`;
export const time = (value: number) =>
  new Intl.DateTimeFormat("pt-BR", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(value);
export const date = (value: number) =>
  new Intl.DateTimeFormat("pt-BR", {
    timeZone,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(value);
export function parseBody(
  value: string,
  timestamp: string,
  author: string,
  start: number,
  now: number,
): string | null {
  if (
    !value.trim() ||
    !/^[+-]?(\d+([.,]\d+)?|[.,]\d+)$/.test(value.trim()) ||
    !Number.isFinite(Number(value.replace(",", ".")))
  )
    return "Informe uma temperatura numérica válida.";
  const numeric = Number(value.replace(",", "."));
  if (numeric < 20 || numeric > 45)
    return "Use um valor entre 20 e 45 °C, limite de entrada da demonstração, sem classificação clínica.";
  const ms = fromDateTimeLocalInput(timestamp);
  if (!Number.isFinite(ms) || ms < start || ms > now)
    return "Use um horário entre o início da sessão e o relógio do cenário.";
  if (!author.trim()) return "Informe o responsável.";
  return null;
}
function isIndoorStorageState(value: unknown): value is State {
  if (!value || typeof value !== "object") return false;
  const state = value as Partial<State>;
  return (
    (typeof state.selectedPatientId === "string" || state.selectedPatientId === null) &&
    typeof state.patientQuery === "string" &&
    typeof state.start === "number" &&
    typeof state.now === "number" &&
    typeof state.step === "number" &&
    typeof state.running === "boolean" &&
    Array.isArray(state.samples) &&
    Array.isArray(state.body) &&
    Array.isArray(state.events) &&
    Array.isArray(state.guidances)
  );
}
function normalizeStateSnapshot(value: unknown, fallbackNow = Date.now()): State {
  if (!isIndoorStorageState(value)) return initialState(fallbackNow);
  const state = value as State;
  return {
    ...initialState(fallbackNow),
    ...state,
    selectedPatientId: state.selectedPatientId === "PAC-001" ? "PAC-001" : null,
    patientQuery: typeof state.patientQuery === "string" ? state.patientQuery : "",
    start: Number.isFinite(state.start) ? state.start : fallbackNow - 12 * 60000,
    now: Number.isFinite(state.now) ? state.now : fallbackNow,
    step: Number.isFinite(state.step) ? state.step : 144,
    running: typeof state.running === "boolean" ? state.running : true,
    samples: Array.isArray(state.samples)
      ? state.samples
          .filter((sample): sample is Sample => !!sample && typeof sample === "object" && typeof (sample as Sample).time === "number" && typeof (sample as Sample).s1 === "number" && typeof (sample as Sample).s2 === "number")
          .slice(-360)
      : initialState(fallbackNow).samples,
    body: Array.isArray(state.body)
      ? state.body
          .filter((reading): reading is BodyReading => !!reading && typeof reading === "object" && typeof (reading as BodyReading).time === "number" && typeof (reading as BodyReading).value === "number" && typeof (reading as BodyReading).author === "string" && typeof (reading as BodyReading).instrument === "string")
          .slice(-200)
          .map(record => ({ ...record, author: patient.responsible }))
      : initialState(fallbackNow).body,
    events: Array.isArray(state.events)
      ? state.events
          .filter((event): event is SessionEvent => !!event && typeof event === "object" && typeof (event as SessionEvent).id === "string" && typeof (event as SessionEvent).time === "number" && typeof (event as SessionEvent).title === "string" && typeof (event as SessionEvent).detail === "string")
          .slice(-1000)
          .map(event => ({
            ...event,
            author: event.author ? patient.responsible : undefined,
            detail: event.id === "start" ? sessionLabel : event.detail,
          }))
      : initialState(fallbackNow).events,
    guidances: Array.isArray(state.guidances)
      ? state.guidances
          .filter((guidance): guidance is Guidance => !!guidance && typeof guidance === "object" && typeof (guidance as Guidance).id === "string" && typeof (guidance as Guidance).time === "number" && typeof (guidance as Guidance).text === "string" && typeof (guidance as Guidance).author === "string")
          .slice(-200)
          .map(record => ({ ...record, author: patient.responsible }))
      : initialState(fallbackNow).guidances,
  };
}
export function restoreState(now = Date.now()): State {
  try {
    const raw = globalThis.localStorage?.getItem(storageKey);
    if (!raw) return initialState(now);
    const parsed = JSON.parse(raw) as unknown;
    return normalizeStateSnapshot(parsed, now);
  } catch {
    return initialState(now);
  }
}
export function persistState(state: State): void {
  try {
    globalThis.localStorage?.setItem(storageKey, JSON.stringify(state));
  } catch {
    // Ignore storage failures and keep the current session in memory.
  }
}
export function clearPersistedState(): boolean {
  try {
    globalThis.localStorage.removeItem(storageKey);
    return true;
  } catch {
    return false;
  }
}

// Stable timestamp ordering; equal timestamps retain insertion order.
export function newestFirst<T extends { time: number }>(entries: T[]): T[] {
  return [...entries].sort((a, b) => b.time - a.time);
}
// Difference of displayed readings, so the three labels agree at one decimal.
export function displayedDifference(sample: Sample): number {
  return Math.abs(Math.round(sample.s1 * 10) - Math.round(sample.s2 * 10)) / 10;
}

export const instrumentOptions = [
  "Termômetro digital",
  "Sonda de temperatura",
  "Outro",
] as const;
export const siteOptions = [
  "Retal",
  "Esofágico",
  "Outro",
  "Não informado",
] as const;
export function validateMethod(
  instrument: string,
  site: string,
  other: string,
): string | null {
  if (
    !(instrumentOptions as readonly string[]).includes(instrument) ||
    !(siteOptions as readonly string[]).includes(site)
  )
    return "Escolha um instrumento e um local válidos.";
  if (instrument === "Outro" && !other.trim())
    return "Informe qual instrumento foi utilizado.";
  return null;
}
