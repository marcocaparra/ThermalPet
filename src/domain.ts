export const patient = {
  id: "PAC-001",
  recordId: "PAC-001",
  name: "Sol",
  species: "Canina",
  breed: "Golden retriever",
  sex: "Fêmea",
  age: "4 anos",
  weight: "27,4 kg",
  procedure: "Castração programada",
  stage: "Recuperação anestésica",
  blanketId: "MANTA-001",
  responsible: "Dr. Bretas",
  observation:
    "Acompanhamento registrado pela equipe; próxima aferição corporal conforme protocolo definido pelo responsável.",
} as const;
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
        detail: "Sol · MANTA-001",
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
    id: crypto.randomUUID(),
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
        id: crypto.randomUUID(),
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
  new Date(value).toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
export const date = (value: number) =>
  new Date(value).toLocaleDateString("pt-BR");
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
  const ms = new Date(timestamp).getTime();
  if (!Number.isFinite(ms) || ms < start || ms > now)
    return "Use um horário entre o início da sessão e o relógio do cenário.";
  if (!author.trim()) return "Informe o responsável.";
  return null;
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
