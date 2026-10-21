import { useState } from "react";
import { Plus } from "lucide-react";
import { useSession } from "../session-context";
import { date, time } from "../domain";
import { Panel, Timeline } from "../components/shared";
import { GuidanceList } from "../components/GuidanceList";
import { RecordForm } from "../components/Forms";
import { Select } from "../components/Select";
import { Toast } from "../components/Toast";
import { useToast } from "../useToast";
export function History() {
  const { state } = useSession(),
    [origin, setOrigin] = useState("todos"),
    [period, setPeriod] = useState("todos"),
    [adding, setAdding] = useState(false),
    toast = useToast();
  return (
    <>
      <div className="page-heading">
        <div>
          <h1>Histórico</h1>
          <p>
            Sol · MANTA-001 · início às {time(state.start)} de{" "}
            {date(state.start)}
          </p>
        </div>
      </div>
      <Panel className="guidance">
        <div className="panel-heading">
          <h2>Orientações para continuidade</h2>
          <button className="secondary" onClick={() => setAdding(true)}>
            <Plus size={16} />
            Adicionar orientação
          </button>
        </div>
        <GuidanceList limit={3} />
        {state.guidances.length > 3 && (
          <details className="guidance-archive">
            <summary>Consultar todas as {state.guidances.length} orientações</summary>
            <GuidanceList start={3} />
          </details>
        )}
      </Panel>
      <Panel>
        <div className="panel-heading">
          <h2>Registros da sessão</h2>
          <div className="filters">
            <label className="sr-only" htmlFor="origin">
              Origem dos eventos
            </label>
            <Select
              id="origin"
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
            >
              <option value="todos">Todas as origens</option>
              <option value="simulacao">Leituras periódicas</option>
              <option value="manual">Anotações manuais</option>
              <option value="cenario">Ações de cenário</option>
            </Select>
            <label className="sr-only" htmlFor="period">
              Período
            </label>
            <Select
              id="period"
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
            >
              <option value="todos">Toda a sessão</option>
              <option value="5">Últimos 5 minutos</option>
              <option value="10">Últimos 10 minutos</option>
            </Select>
          </div>
        </div>
        <Timeline origin={origin} period={period} />
        <p className="micro">
          Leituras periódicas a cada 5 minutos de sessão; anotações manuais
          imediatas.
        </p>
      </Panel>
      {adding && (
        <RecordForm
          kind="guidance"
          close={() => setAdding(false)}
          onSaved={() =>
            toast.notify("Orientação adicionada sem substituir as anteriores")
          }
        />
      )}
      <Toast message={toast.message} close={toast.clear} />
    </>
  );
}
