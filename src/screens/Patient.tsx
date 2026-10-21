import { ArrowLeft, ArrowRight, BookOpen } from "lucide-react";
import { useSession } from "../session-context";
import { date, time, patient } from "../domain";
import { go } from "../navigation";
import { Panel, Portrait, BodyCard, Tag } from "../components/shared";
import { GuidanceList } from "../components/GuidanceList";
export function Patient() {
  const { state } = useSession();
  return (
    <>
      <div className="page-heading">
        <div>
          <button className="back-link" onClick={() => go("pacientes")}>
            <ArrowLeft size={15} />
            Pacientes
          </button>
          <h1>Ficha da paciente</h1>
          <p>Identificação e contexto do atendimento.</p>
        </div>
        {state.selectedPatientId && (
          <button className="primary" onClick={() => go("monitoramento")}>
            Abrir monitoramento <ArrowRight size={16} />
          </button>
        )}
      </div>
      <Panel className="work-panel">
        <div className="patient-detail-header">
          <Portrait large />
          <div>
            <div className="name-line">
              <h2>Sol</h2>
              <span className="small-pill">PAC-001</span>
            </div>
            <p>
              {patient.breed} · {patient.species} · {patient.sex}
            </p>
            <div className="profile-meta">
              <span>{patient.age}</span>
              <span>{patient.weight}</span>
              <Tag>{patient.stage}</Tag>
            </div>
          </div>
        </div>
        <div className="patient-info-grid">
          <section>
            <h3>Atendimento</h3>
            <dl className="details">
              {[
                ["Procedimento", patient.procedure],
                ["Etapa", patient.stage],
                ["Responsável", patient.responsible],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </section>
          <section>
            <h3>Sessão associada</h3>
            <dl className="details">
              {[
                ["Manta", "MANTA-001"],
                ["Início", `${date(state.start)} · ${time(state.start)}`],
                [
                  "Situação",
                  state.running ? "Em andamento" : "Simulação pausada",
                ],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
        <div className="patient-observation">
          <h3>Observação</h3>
          <p>{patient.observation}</p>
        </div>
      </Panel>
      <div className="patient-bottom">
        <BodyCard />
        <Panel className="patient-guidance">
          <div className="panel-heading">
            <h2>Continuidade do acompanhamento</h2>
            <BookOpen size={19} />
          </div>
          <GuidanceList limit={2} />
          <button className="text-button" onClick={() => go("historico")}>
            Ver todas no Histórico <ArrowRight size={15} />
          </button>
        </Panel>
      </div>
    </>
  );
}
