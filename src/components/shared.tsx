import {
  Activity,
  ArrowRight,
  Clock3,
  FileText,
  Heart,
  Play,
  Thermometer,
} from "lucide-react";
import type { ReactNode } from "react";
import { useSession } from "../session-context";
import { date, temp, time, newestFirst } from "../domain";
import { go } from "../navigation";
export function Portrait({ large = false }: { large?: boolean }) {
  return (
    <div className={`portrait ${large ? "large" : ""}`}>
      <img
        src="/patients/sol.png"
        alt="Sol, golden retriever com coleira laranja"
        width={large ? 100 : 56}
        height={large ? 100 : 56}
      />
    </div>
  );
}
// Apply tnum to digits only: Fustat also widens punctuation/spaces under tnum.
export function Temperature({ value }: { value: number }) {
  const text = temp(value);
  return (
    <span className="temperature-text" role="img" aria-label={text}>
      <span aria-hidden="true">
        {[...text].map((char, index) => (
          <span
            key={index}
            className={/\d/.test(char) ? "thermal-digit" : undefined}
          >
            {char}
          </span>
        ))}
      </span>
    </span>
  );
}
export function Panel({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return <section className={`panel ${className}`}>{children}</section>;
}
export function Tag({ children }: { children: ReactNode }) {
  return (
    <span className="tag">
      <span />
      {children}
    </span>
  );
}
export function Identity() {
  return (
    <div className="identity">
      <Portrait />
      <div>
        <div className="eyebrow">PAC-001</div>
        <h2>
          Sol <span className="sex">♀</span>
        </h2>
        <p>
          Canina <span className="dot">·</span> Golden retriever
        </p>
      </div>
    </div>
  );
}
export function BodyCard({ actionable = true }: { actionable?: boolean }) {
  const { state } = useSession(),
    body = state.body.at(-1)!;
  const minutes = Math.max(0, Math.floor((state.now - body.time) / 60000));
  return (
    <Panel className="body-card">
      <div className="section-label">
        <Heart size={18} />
        Temperatura corporal <span className="small-pill">Manual</span>
      </div>
      <div className="body-value">
        <Temperature value={body.value} />
      </div>
      <p>
        {minutes === 0 ? "Aferida agora" : `Aferida há ${minutes} ${minutes === 1 ? "minuto" : "minutos"}`}
      </p>
      <div className="body-foot">
        <Clock3 size={14} />
        {time(body.time)} <span>· {date(body.time)}</span>
      </div>
      <p className="micro">
        {body.author}
        <br />
        {body.instrument}
        {body.site ? ` · ${body.site}` : ""}
      </p>
      {actionable && state.selectedPatientId && (
        <button className="text-button" onClick={() => go("historico")}>
          Ver no histórico <ArrowRight size={15} />
        </button>
      )}
    </Panel>
  );
}
export function Timeline({
  compact = false,
  origin = "todos",
  period = "todos",
}: {
  compact?: boolean;
  origin?: string;
  period?: string;
}) {
  const { state } = useSession();
  const events = newestFirst(state.events)
    .filter(
      (e) =>
        (origin === "todos" || e.origin === origin) &&
        (period === "todos" || e.time >= state.now - Number(period) * 60000),
    )
    .slice(0, compact ? 3 : 100);
  return (
    <div className="timeline">
      {events.length ? (
        events.map((e) => (
          <div className="event" key={e.id}>
            <span className={`event-icon ${e.origin}`}>
              {e.origin === "simulacao" ? (
                <Activity size={15} />
              ) : e.origin === "manual" ? (
                <FileText size={15} />
              ) : (
                <Play size={14} />
              )}
            </span>
            <div>
              <div className="event-title">
                {e.title}
                <time>{time(e.time)}</time>
              </div>
              <span className="event-origin">
                {e.origin === "simulacao"
                  ? "Automático · simulação"
                  : e.origin === "manual"
                    ? `Registro manual${e.author ? ` · ${e.author}` : ""}`
                    : "Ação de cenário"}
              </span>
              {e.detail.length > 105 ? (
                <details className="event-details">
                  <summary>
                    {e.detail.slice(0, 100).trim()}…{" "}
                    <span className="details-open-label">
                      Expandir detalhes
                    </span>
                    <span className="details-close-label">
                      Recolher detalhes
                    </span>
                  </summary>
                  <p>{e.detail}</p>
                </details>
              ) : (
                <p>{e.detail}</p>
              )}
            </div>
          </div>
        ))
      ) : (
        <p className="empty">Nenhum evento neste filtro.</p>
      )}
    </div>
  );
}
export function SensorValues() {
  const { state } = useSession(),
    last = state.samples.at(-1)!;
  return (
    <div className="sensor-values">
      <div>
        <span className="section-label">
          <i className="series-dot" />
          Sensor 1
        </span>
        <strong key={temp(last.s1)}>
          <Temperature value={last.s1} />
        </strong>
        <span className="micro">Ponto NTC 1</span>
      </div>
      <div>
        <span className="section-label">
          <i className="series-dot second" />
          Sensor 2
        </span>
        <strong key={temp(last.s2)}>
          <Temperature value={last.s2} />
        </strong>
        <span className="micro">Ponto NTC 2</span>
      </div>
      <div className="setting">
        <span className="section-label">
          <Thermometer size={13} />
          Temperatura configurada
        </span>
        <strong>
          <Temperature value={37} />
        </strong>
        <span className="micro">Valor configurado na simulação</span>
      </div>
    </div>
  );
}
