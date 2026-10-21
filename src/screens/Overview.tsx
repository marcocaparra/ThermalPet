import { ArrowRight, Clock3, Layers, Thermometer } from "lucide-react";
import { useSession } from "../session-context";
import { patient, time } from "../domain";
import { go } from "../navigation";
import { PatientTable } from "../components/PatientTable";
import {
  Panel,
  Identity,
  BodyCard,
  Timeline,
  SensorValues,
  Tag,
} from "../components/shared";
import { SensorChart } from "../components/SensorChart";
export function Overview() {
  const { state } = useSession(),
    last = state.samples.at(-1)!;
  return (
    <>
      <div className="page-heading">
        <div>
          <h1>Visão geral</h1>
          <p>
            {state.selectedPatientId
              ? "Acompanhamento da Sol e informações da sessão."
              : "Acesso aos pacientes e às atividades de acompanhamento."}
          </p>
        </div>
      </div>
      {!state.selectedPatientId ? (
        <>
          <Panel className="work-panel">
            <PatientTable />
            <div className="operational-facts">
              <span>
                <Thermometer size={18} />
                <strong>2</strong> pontos de medição
              </span>
              <button
                className="text-button"
                onClick={() => go("mantas/manta-001")}
              >
                <Layers size={17} />
                MANTA-001 <ArrowRight size={14} />
              </button>
              <span>
                <Clock3 size={16} />
                Última leitura <strong>{time(last.time)}</strong>
              </span>
            </div>
          </Panel>
          <Panel className="activity-panel">
            <div className="panel-heading">
              <div>
                <h2>Atividades recentes</h2>
                <p>Registros automáticos e anotações da equipe.</p>
              </div>
              <button className="text-button" onClick={() => go("pacientes")}>
                Selecionar paciente <ArrowRight size={15} />
              </button>
            </div>
            <Timeline compact />
          </Panel>
        </>
      ) : (
        <>
          <Panel className="work-panel selected-dashboard">
            <div className="selected-dashboard-header">
              <Identity />
              <div className="session-context">
                <span>{patient.stage}</span>
                <small>{patient.responsible} · MANTA-001</small>
              </div>
              <Tag>
                {state.running ? "Simulação ativa" : "Simulação pausada"}
              </Tag>
              <button className="primary" onClick={() => go("monitoramento")}>
                Abrir monitoramento <ArrowRight size={16} />
              </button>
            </div>
            <div className="selected-dashboard-grid">
              <section>
                <div className="panel-heading">
                  <h2>Temperatura da manta</h2>
                  <span className="micro">
                    Última leitura: {time(last.time)}
                  </span>
                </div>
                <SensorValues />
                <SensorChart compact />
                <div className="session-facts">
                  <span>
                    <Clock3 size={15} />
                    Tempo simulado ativo:{" "}
                    <strong>
                      {Math.floor((state.now - state.start) / 60000)} min
                    </strong>
                  </span>
                  <span>Início às {time(state.start)}</span>
                </div>
              </section>
              <BodyCard />
            </div>
          </Panel>
          <Panel className="activity-panel">
            <div className="panel-heading">
              <h2>Últimos acontecimentos</h2>
              <button className="text-button" onClick={() => go("historico")}>
                Ver histórico <ArrowRight size={15} />
              </button>
            </div>
            <Timeline compact />
          </Panel>
        </>
      )}
    </>
  );
}
