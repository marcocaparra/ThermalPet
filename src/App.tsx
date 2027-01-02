import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Activity,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Dog,
  UserRound,
  LayoutDashboard,
  Layers,
  BookOpen,
} from "lucide-react";
import { clearPersistedState } from "./domain";
import { SessionProvider } from "./store";
import { useSession } from "./session-context";
import { Overview } from "./screens/Overview";
import { Monitoring } from "./screens/Monitoring";
import { Patient } from "./screens/Patient";
import { Patients } from "./screens/Patients";
import { History } from "./screens/History";
import { Blanket, Blankets } from "./screens/Blanket";
import { ChoosePatient } from "./components/PatientTable";
import { LocalClock } from "./components/LocalClock";
import "./App.css";
const pages = [
  { id: "visao-geral", label: "Visão geral", icon: LayoutDashboard },
  { id: "pacientes", label: "Pacientes", icon: Dog },
  { id: "monitoramento", label: "Monitoramento térmico", icon: Activity },
  { id: "historico", label: "Histórico", icon: BookOpen },
  { id: "mantas", label: "Mantas", icon: Layers },
];
const validRoutes = new Set([
  "visao-geral",
  "pacientes",
  "monitoramento",
  "historico",
  "mantas",
  "pacientes/sol",
  "mantas/manta-001",
]);
function route() {
  const hash = location.hash.slice(1);
  if (hash === "sol") return "pacientes/sol";
  if (hash === "manta") return "mantas/manta-001";
  return validRoutes.has(hash) ? hash : "visao-geral";
}
function Shell() {
  const { state } = useSession();
  const [page, setPage] = useState(route),
    [collapsed, setCollapsed] = useState(false);
  const pageRef = useRef(page),
    positions = useRef<Record<string, number>>({});
  useEffect(() => {
    window.history.scrollRestoration = "manual";
    const update = () => {
      positions.current[pageRef.current] = window.scrollY;
      const next = route();
      pageRef.current = next;
      setPage(next);
    };
    window.addEventListener("hashchange", update);
    return () => {
      window.removeEventListener("hashchange", update);
      window.history.scrollRestoration = "auto";
    };
  }, []);
  useEffect(() => {
    const frame = requestAnimationFrame(() =>
      window.scrollTo({
        top: positions.current[page] || 0,
        behavior: "instant",
      }),
    );
    return () => cancelAnimationFrame(frame);
  }, [page]);
  const current = pages.find((p) => p.id === page.split("/")[0]) || pages[0];
  const guarded = (view: ReactNode, history = false) =>
    state.selectedPatientId ? view : <ChoosePatient history={history} />;
  const views: Record<string, ReactNode> = {
    "visao-geral": <Overview />,
    pacientes: <Patients />,
    "pacientes/sol": <Patient />,
    monitoramento: guarded(<Monitoring />),
    historico: guarded(<History />, true),
    mantas: <Blankets />,
    "mantas/manta-001": <Blanket />,
  };
  return (
    <div className={`app ${collapsed ? "collapsed" : ""}`}>
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="brand" aria-label="ThermalPet">
            <img
              className="brand-full"
              src="/brand/thermalpet-banner.png"
              alt="ThermalPet"
              width={178}
              height={56}
            />
            <img
              className="brand-compact"
              src="/brand/thermalpet-symbol.png"
              alt=""
              width={34}
              height={34}
            />
          </div>
          <button
            className="collapse-toggle icon-button"
            aria-label={collapsed ? "Expandir menu" : "Recolher menu"}
            aria-expanded={!collapsed}
            onClick={() => setCollapsed(!collapsed)}
          >
            {collapsed ? <ChevronRight size={17} /> : <ChevronLeft size={17} />}
          </button>
        </div>
        <nav aria-label="Navegação principal">
          {pages.map((p) => (
            <a
              href={`#${p.id}`}
              key={p.id}
              className={current.id === p.id ? "active" : ""}
              aria-label={p.label}
              aria-current={current.id === p.id ? "page" : undefined}
            >
              <p.icon size={20} />
              <span className="nav-text">{p.label}</span>
              <span className="nav-tooltip" role="tooltip">
                {p.label}
              </span>
            </a>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <button
            type="button"
            className="clear-local"
            aria-label="Limpar dados locais"
            title="Limpar dados locais"
            onClick={() => {
              if (!window.confirm("Apagar registros, busca e seleção deste navegador e iniciar uma nova demonstração?")) return;
              if (clearPersistedState()) window.location.reload();
              else window.alert("Não foi possível limpar os dados. Verifique as permissões do navegador.");
            }}
          >
            <Trash2 size={16} />
            <span className="nav-text">Limpar dados locais</span>
          </button>
          <div className="user">
            <span className="user-avatar">
              <UserRound size={20} />
            </span>
            <div className="user-text">
              <strong>Demonstração</strong>
              <span>Dados fictícios</span>
            </div>
            <span className="user-tooltip">
              Demonstração · Dados fictícios
            </span>
          </div>
        </div>
      </aside>
      <main>
        <header className="topbar">
          <div className="breadcrumb">
            <current.icon size={18} />
            <span>{current.label}</span>
            {page.includes("/") && (
              <>
                <ChevronRight size={14} />
                <strong>
                  {page.startsWith("pacientes") ? "Mel" : "MANTA-001"}
                </strong>
              </>
            )}
          </div>
          <div className="header-tools">
            <span
              className={
                state.selectedPatientId
                  ? "patient-context selected"
                  : "patient-context"
              }
            >
              {state.selectedPatientId
                ? "Paciente selecionada: Mel"
                : "Nenhum paciente selecionado"}
            </span>
            <LocalClock />
          </div>
        </header>
        <div className="content">
          <div key={page} className="page-view">
            {views[page] || views["visao-geral"]}
          </div>
        </div>
      </main>
    </div>
  );
}
export default function App() {
  return (
    <SessionProvider>
      <Shell />
    </SessionProvider>
  );
}
