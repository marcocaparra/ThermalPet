import { Panel } from "../components/shared";
import { PatientTable } from "../components/PatientTable";
export function Patients() {
  return (
    <>
      <div className="page-heading">
        <div>
          <h1>Pacientes</h1>
          <p>Consulte os cadastros e selecione um paciente para acompanhar.</p>
        </div>
      </div>
      <Panel className="work-panel">
        <PatientTable selectable />
      </Panel>
    </>
  );
}
