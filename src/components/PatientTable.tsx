import { ArrowRight, Search, Dog, Check } from "lucide-react";
import { useSession } from "../session-context";
import { patient } from "../domain";
import { go } from "../navigation";
import { Portrait } from "./shared";
import { Toast } from "./Toast";
import { useToast } from "../useToast";
export function PatientTable({ selectable = false }: { selectable?: boolean }) {
  const { state, dispatch } = useSession(),
    toast = useToast();
  const query = selectable ? state.patientQuery : "";
  const setQuery = (query: string) => dispatch({ type: "search", query });
  const match =
    `${patient.name} ${patient.recordId} ${patient.species} ${patient.breed}`
      .toLocaleLowerCase("pt-BR")
      .includes(query.trim().toLocaleLowerCase("pt-BR"));
  function select() {
    if (!selectable) {
      go("pacientes");
      return;
    }
    const selected = state.selectedPatientId;
    dispatch({ type: "select", patientId: selected ? null : "PAC-001" });
    toast.notify(
      selected
        ? "Seleção de paciente removida"
        : "Mel selecionada para acompanhamento",
    );
  }
  return (
    <>
      <div className="table-toolbar">
        <div>
          <h2>
            {selectable ? "Pacientes cadastrados" : "Acesso ao acompanhamento"}
          </h2>
          <p className="micro">
            Consulte a ficha ou selecione um paciente para acompanhar.
          </p>
        </div>
        {selectable && (
          <label className="search-field">
            <Search size={17} />
            <span className="sr-only">Buscar paciente por nome ou ID</span>
            <input
              aria-label="Buscar paciente por nome ou ID"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar por nome ou ID"
            />
            {query && (
              <button
                className="clear-search"
                onClick={() => setQuery("")}
                aria-label="Limpar busca"
              >
                ×
              </button>
            )}
          </label>
        )}
      </div>
      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Paciente</th>
              <th>Espécie / raça</th>
              <th>Atendimento</th>
              <th className="action-cell">Ações</th>
            </tr>
          </thead>
          <tbody>
            {match && (
              <tr className={state.selectedPatientId ? "selected-row" : ""}>
                <td>
                  <button
                    className="patient-cell"
                    onClick={() => go("pacientes/sol")}
                    aria-label="Ver ficha de Mel"
                  >
                    <Portrait />
                    <span>
                      <strong>Mel</strong>
                      <small>PAC-001 · Fêmea</small>
                    </span>
                  </button>
                </td>
                <td>
                  Canina<span className="cell-secondary">Golden retriever</span>
                </td>
                <td>
                  <span className="status-label">
                    <i />
                    Recuperação anestésica
                  </span>
                  <span className="cell-secondary">Castração programada</span>
                </td>
                <td className="action-cell">
                  <div className="row-actions">
                    {state.selectedPatientId && selectable && (
                      <span className="selection-badge">
                        <Check size={13} />
                        Selecionada
                      </span>
                    )}
                    <button
                      className="secondary"
                      onClick={() => go("pacientes/sol")}
                    >
                      Ver ficha
                    </button>
                    <button
                      className={
                        state.selectedPatientId && selectable
                          ? "secondary clear-selection"
                          : "primary"
                      }
                      onClick={select}
                      title={
                        selectable
                          ? undefined
                          : "Selecionar na página Pacientes"
                      }
                    >
                      {state.selectedPatientId && selectable
                        ? "Desselecionar"
                        : selectable ? "Selecionar" : "Ir para Pacientes"}
                      {!selectable && <ArrowRight size={15} />}
                    </button>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
        {!match && (
          <div className="search-empty">
            <Search size={25} />
            <h3>Nenhum paciente encontrado</h3>
            <p>Verifique o nome ou identificador pesquisado.</p>
            <button className="text-button" onClick={() => setQuery("")}>
              Limpar busca
            </button>
          </div>
        )}
      </div>
      {selectable && state.selectedPatientId && (
        <div className="selection-shortcuts">
          <span>Mel selecionada para acompanhamento</span>
          <button className="text-button" onClick={() => go("monitoramento")}>
            Abrir monitoramento <ArrowRight size={15} />
          </button>
          <button className="text-button" onClick={() => go("historico")}>
            Ver histórico <ArrowRight size={15} />
          </button>
        </div>
      )}
      <Toast message={toast.message} close={toast.clear} />
    </>
  );
}
export function ChoosePatient({ history = false }: { history?: boolean }) {
  return (
    <section className="panel context-empty">
      <div className="empty-icon">
        <Dog size={27} />
      </div>
      <h1>{history ? "Selecione um paciente para consultar seus registros anteriores" : "Selecione um paciente para iniciar o acompanhamento"}</h1>
      <p>
        A seleção é feita na página Pacientes.
      </p>
      <button className="primary" onClick={() => go("pacientes")}>
        Selecionar paciente <ArrowRight size={16} />
      </button>
    </section>
  );
}
