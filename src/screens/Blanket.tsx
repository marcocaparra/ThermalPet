import { useState } from "react";
import { Activity, ArrowRight, ArrowLeft, Layers } from "lucide-react";
import { useSession } from "../session-context";
import { time, temp, displayedDifference } from "../domain";
import { go } from "../navigation";
import { Panel, Tag, Temperature } from "../components/shared";
export function Blankets() {
  const { state } = useSession(),
    last = state.samples.at(-1)!;
  return (
    <>
      <div className="page-heading">
        <div>
          <h1>Mantas</h1>
          <p>Equipamentos e pontos de medição associados às sessões.</p>
        </div>
      </div>
      <Panel className="equipment-summary">
        <div className="equipment-thumbnail" aria-hidden="true">
          <div className="mini-mat">
            <i />
            <i />
          </div>
        </div>
        <div className="equipment-identity">
          <h2>MANTA-001</h2>
          <p>2 pontos NTC · Associada à Mel</p>
          <span className="micro">Última leitura: {time(last.time)}</span>
        </div>
        <div className="equipment-readings">
          <span>
            Sensor 1
            <strong>
              <Temperature value={last.s1} />
            </strong>
          </span>
          <span>
            Sensor 2
            <strong>
              <Temperature value={last.s2} />
            </strong>
          </span>
        </div>
        <button className="primary" onClick={() => go("mantas/manta-001")}>
          Ver detalhes <ArrowRight size={16} />
        </button>
      </Panel>
      <div className="equipment-note">
        <Layers size={16} />
        <span>As leituras representam dois pontos distintos da manta.</span>
      </div>
    </>
  );
}
export function Blanket() {
  const { state } = useSession();
  const [sensor, setSensor] = useState<1 | 2>(1);
  const last = state.samples.at(-1)!;
  return (
    <>
      <div className="page-heading">
        <div>
          <button className="back-link" onClick={() => go("mantas")}>
            <ArrowLeft size={15} />
            Mantas
          </button>
          <h1>MANTA-001</h1>
          <p>Representação conceitual e pontos de medição.</p>
        </div>
        <Tag>Sessão associada à Mel</Tag>
      </div>
      <Panel className="work-panel">
        <div className="blanket-grid">
          <section>
            <div className="blanket-drawing">
              <div className="blanket-surface">
                <div className="heat-track" />
                {([1, 2] as const).map((n) => (
                  <button
                    key={n}
                    className={`ntc ${n === 1 ? "first" : "last"} ${sensor === n ? "sensor-active" : ""}`}
                    aria-label={`Sensor NTC ${n}`}
                    aria-pressed={sensor === n}
                    onClick={() => setSensor(n)}
                    onMouseEnter={() => setSensor(n)}
                    onFocus={() => setSensor(n)}
                    title={`Sensor NTC ${n} · ponto de medição da manta`}
                  >
                    {n}
                  </button>
                ))}
                <span className="blanket-brand">ThermalPet</span>
              </div>
              <div className="blanket-cable" />
              <div className="controller">
                <Activity size={22} />
                <span>
                  Controle
                  <br />
                  local proposto
                </span>
              </div>
            </div>
            <div className="sensor-detail" aria-live="polite">
              <span className="small-pill">Sensor NTC {sensor}</span>
              <strong>
                <Temperature value={sensor === 1 ? last.s1 : last.s2} />
              </strong>
              <p>Ponto de medição da manta · não mede temperatura corporal.</p>
              <span className="micro">Última amostra: {time(last.time)}</span>
            </div>
            <div className="sensor-links">
              {([1, 2] as const).map((n) => (
                <button
                  className={
                    sensor === n ? "sensor-link active" : "sensor-link"
                  }
                  key={n}
                  onClick={() => setSensor(n)}
                  aria-pressed={sensor === n}
                >
                  <b>{n}</b>
                  <span>Sensor NTC {n}</span>
                  <strong>
                    <Temperature value={n === 1 ? last.s1 : last.s2} />
                  </strong>
                </button>
              ))}
            </div>
          </section>
          <section className="blanket-information">
            <h2>Informações do equipamento</h2>
            <dl className="details">
              {[
                ["Identificação", "MANTA-001"],
                ["Paciente associada", "Mel · Golden retriever"],
                [
                  "Estado do cenário",
                  state.running
                    ? "Aquecimento representado"
                    : "Simulação pausada",
                ],
                ["Pontos de medição", "2 sensores NTC"],
                ["Última leitura", time(last.time)],
                [
                  "Diferença entre pontos",
                  temp(displayedDifference(last)),
                ],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            <details className="architecture-details">
              <summary>Detalhes técnicos</summary>
              <div className="architecture">
                <span>2 NTCs</span>
                <ArrowRight size={15} />
                <span>ESP32</span>
                <ArrowRight size={15} />
                <span>MOSFET</span>
              </div>
              <p className="prose">
                Controle local e proteção térmica independente previstos.
                Dimensionamento e testes ainda pendentes.
              </p>
              <p className="concept-note">
                Dimensão conceitual de aproximadamente 40 × 60 cm, pensada para
                gatos e cães pequenos; adequação ao porte de Mel não validada.
              </p>
            </details>
          </section>
        </div>
      </Panel>
    </>
  );
}
