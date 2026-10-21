import { useToast } from "../useToast";
import { Toast } from "../components/Toast";
import { useState } from "react";
import { Plus } from "lucide-react";
import { useSession } from "../session-context";
import { time, patient } from "../domain";
import {
  Panel,
  Identity,
  BodyCard,
  Timeline,
  SensorValues,
  Tag,
} from "../components/shared";
import { SensorChart } from "../components/SensorChart";
import { Controls, RecordForm } from "../components/Forms";
export function Monitoring() {
  const { state } = useSession();
  const [form, setForm] = useState<"body" | "note" | null>(null);
  const toast = useToast();
  return (
    <>
      <div className="page-heading">
        <div>
          <h1>Monitoramento térmico</h1>
          <p>Sol · MANTA-001 · {patient.stage}</p>
        </div>
        <Controls />
      </div>
      <Panel className="monitor-work">
        <div className="session-strip">
          <Identity />
          <div>
            <span className="micro">Início da sessão simulada</span>
            <strong className="numeric">{time(state.start)}</strong>
          </div>
          <div>
            <span className="micro">Tempo simulado ativo</span>
            <strong className="numeric">
              {Math.floor((state.now - state.start) / 60000)} min{" "}
              {Math.floor((state.now - state.start) / 1000) % 60} s
            </strong>
          </div>
          <div>
            <span className="micro">Responsável</span>
            <strong>{patient.responsible}</strong>
          </div>
        </div>
        <div className="monitor-grid">
          <section className="thermal-panel">
            <div className="panel-heading">
              <h2>Temperatura da manta</h2>
              <Tag>
                {state.running ? "Simulação ativa" : "Simulação pausada"}
              </Tag>
            </div>
            <SensorValues />
            <SensorChart />
            <div className="chart-footer">
              <span>Aquecimento representado · ajuste ilustrativo</span>
              <span>Última leitura: {time(state.now)}</span>
            </div>
            <p className="micro chart-note">
              Demonstração — valores simulados. O ajuste não é uma recomendação
              clínica.
            </p>
          </section>
          <div className="monitor-aside">
            <BodyCard actionable={false} />
            <button
              className="primary full"
              onClick={() => {
                setForm("body");
              }}
            >
              <Plus size={17} />
              Registrar aferição corporal
            </button>
          </div>
        </div>
        <div className="monitor-events">
          <div className="panel-heading">
            <div>
              <h2>Eventos e observações</h2>
              <p>
                Registros da manta a cada 5 minutos; anotações manuais
                imediatas.
              </p>
            </div>
            <button
              className="secondary"
              onClick={() => {
                setForm("note");
              }}
            >
              <Plus size={16} />
              Registrar observação
            </button>
          </div>

          <Timeline compact />
        </div>
      </Panel>
      <Toast message={toast.message} close={toast.clear} />
      {form && (
        <RecordForm
          kind={form}
          close={() => setForm(null)}
          onSaved={() => toast.notify("Registro salvo no histórico da sessão")}
        />
      )}
    </>
  );
}
