import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { Check, Pause, Play, RotateCcw, X } from "lucide-react";
import { useSession } from "../session-context";
import {
  parseBody,
  time,
  patient,
  instrumentOptions,
  siteOptions,
  validateMethod,
  toDateTimeLocalInput,
  type NoteCategory,
} from "../domain";
import { Select } from "./Select";
export function Dialog({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null),
    timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined),
    [closing, setClosing] = useState(false);
  function requestClose() {
    if (closing) return;
    setClosing(true);
    timer.current = setTimeout(
      close,
      matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 150,
    );
  }
  useEffect(() => {
    const previous = document.activeElement as HTMLElement,
      el = ref.current!;
    el.showModal();
    el.querySelector<HTMLElement>("input,textarea,button")?.focus();
    return () => {
      clearTimeout(timer.current);
      el.close();
      previous?.focus();
    };
  }, []);
  return (
    <dialog
      className={closing ? "dialog-closing" : ""}
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        requestClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          const r = e.currentTarget.getBoundingClientRect();
          if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) requestClose();
        }
      }}
      onClickCapture={(e) => {
        if ((e.target as HTMLElement).closest("[data-dialog-close]")) {
          e.preventDefault();
          e.stopPropagation();
          requestClose();
        }
      }}
    >
      <div className="panel-heading">
        <h2>{title}</h2>
        <button
          className="icon-button"
          aria-label="Fechar"
          onClick={requestClose}
        >
          <X size={20} />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export function Controls() {
  const { state, dispatch } = useSession(),
    [reset, setReset] = useState(false);
  return (
    <>
      <div className="controls">
        <button
          className="secondary"
          onClick={() => dispatch({ type: "toggle" })}
        >
          {state.running ? <Pause size={16} /> : <Play size={16} />}{" "}
          {state.running ? "Pausar" : "Continuar"}
        </button>
        <button
          className="icon-button"
          aria-label="Reiniciar cenário"
          title="Reiniciar cenário"
          onClick={() => setReset(true)}
        >
          <RotateCcw size={17} />
        </button>
      </div>
      {reset && (
        <Dialog title="Reiniciar o cenário?" close={() => setReset(false)}>
          <p>
            Os registros adicionados serão removidos e os dados iniciais
            restaurados. A seleção da paciente será mantida.
          </p>
          <div className="dialog-actions">
            <button
              className="secondary"
              data-dialog-close
              onClick={() => setReset(false)}
            >
              Cancelar
            </button>
            <button
              className="primary"
              onClick={() => {
                dispatch({ type: "reset", now: Date.now() });
                setReset(false);
              }}
            >
              Reiniciar cenário
            </button>
          </div>
        </Dialog>
      )}
    </>
  );
}
function localInputTime(ms: number) {
  return toDateTimeLocalInput(ms);
}
export function RecordForm({
  kind,
  close,
  onSaved,
}: {
  kind: "body" | "note" | "guidance";
  close: () => void;
  onSaved?: () => void;
}) {
  const { state, dispatch } = useSession(),
    [error, setError] = useState(""),
    [instrument, setInstrument] = useState<string>(instrumentOptions[0]),
    [site, setSite] = useState<string>("Não informado"),
    [value, setValue] = useState("");
  const submitted = useRef(false);
  const isBody = kind === "body",
    isGuidance = kind === "guidance";
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitted.current) return;
    const data = new FormData(e.currentTarget),
      author = patient.responsible;
    if (isBody) {
      const timestamp = String(data.get("time")),
        other = String(data.get("otherInstrument") || "").trim(),
        otherSite = String(data.get("otherSite") || "").trim();
      const invalid =
        parseBody(value, timestamp, author, state.start, state.now) ||
        validateMethod(instrument, site, other) ||
        (site === "Outro" && !otherSite ? "Informe qual local de aferição foi utilizado." : null);
      if (invalid) {
        setError(invalid);
        return;
      }
      dispatch({
        type: "body",
        reading: {
          value: Number(value.replace(",", ".")),
          time: new Date(timestamp).getTime(),
          author,
          instrument: instrument === "Outro" ? other : instrument,
          site: site === "Outro" ? otherSite : site,
        },
      });
    } else {
      const text = String(data.get("text") || "").trim();
      if (!text) {
        setError(
          isGuidance ? "Escreva uma orientação." : "Escreva uma observação.",
        );
        return;
      }
      if (isGuidance) dispatch({ type: "guidance", text });
      else
        dispatch({
          type: "note",
          text,
          author,
          category: String(
            data.get("category") || "Observação geral",
          ) as NoteCategory,
        });
    }
    submitted.current = true;
    onSaved?.();
    close();
  }
  return (
    <Dialog
      title={
        isBody
          ? "Registrar temperatura corporal"
          : isGuidance
            ? "Adicionar orientação"
            : "Registrar observação"
      }
      close={close}
    >
      <p>
        {isBody
          ? "Aferição manual com instrumento externo, separada dos sensores da manta."
          : `Horário simulado da sessão: ${time(state.now)}`}
      </p>
      <form onSubmit={submit} noValidate>
        <p>Use apenas dados fictícios. Os registros ficam salvos neste navegador.</p>
        {isBody ? (
          <>
            <label>
              Temperatura corporal (°C)
              <input
                name="value"
                inputMode="decimal"
                autoComplete="off"
                placeholder="Ex.: 37,4"
                maxLength={14}
                required
                value={value}
                onChange={(e) => {
                  const raw = e.target.value.includes(",")
                    ? e.target.value
                    : e.target.value.replace(".", ",");
                  setValue(raw);
                  setError(
                    raw && !/^[+-]?\d*([,]\d*)?$/.test(raw)
                      ? "Digite uma temperatura decimal, por exemplo 37,4."
                      : "",
                  );
                }}
              />
            </label>
            <label>
              Data e horário da sessão simulada
              <input
                type="datetime-local"
                step="1"
                name="time"
                defaultValue={localInputTime(state.now)}
                min={localInputTime(state.start)}
                max={localInputTime(state.now)}
                required
              />
            </label>
            <div className="form-grid">
              <label>
                Instrumento de aferição
                <Select
                  name="instrument"
                  value={instrument}
                  onChange={(e) => {
                    setInstrument(e.target.value);
                    setError("");
                  }}
                >
                  {instrumentOptions.map((option) => (
                    <option key={option}>{option}</option>
                  ))}
                </Select>
              </label>
              <label>
                Local de aferição
                <Select name="site" value={site} onChange={(e) => { setSite(e.target.value); setError(""); }}>
                  {siteOptions.map((option) => (
                    <option key={option}>{option}</option>
                  ))}
                </Select>
              </label>
            </div>
            {instrument === "Outro" && (
              <label>
                Qual instrumento?
                <input
                  name="otherInstrument"
                  onChange={() => setError("")}
                  maxLength={100}
                  required
                  placeholder="Nome do instrumento utilizado"
                />
              </label>
            )}
            {site === "Outro" && (
              <label>Qual local de aferição?
                <input name="otherSite" maxLength={100} required onChange={() => setError("")} />
              </label>
            )}
          </>
        ) : (
          <>
            {!isGuidance && (
              <label>
                Categoria (opcional)
                <Select name="category" defaultValue="Observação geral">
                  {(
                    [
                      "Observação geral",
                      "Intervenção",
                      "Alteração de acompanhamento",
                      "Passagem de responsabilidade",
                    ] as const
                  ).map((option) => (
                    <option key={option}>{option}</option>
                  ))}
                </Select>
              </label>
            )}
            <label>
              {isGuidance ? "Orientação" : "Observação"}
              <textarea
                name="text"
                rows={4}
                maxLength={1500}
                required
                placeholder={
                  isGuidance
                    ? "O que deve ser considerado na continuidade do acompanhamento?"
                    : "O que deve ficar registrado nesta sessão?"
                }
                onChange={() => setError("")}
              />
            </label>
          </>
        )}
        <label>
          Responsável
          <input name="author" value={patient.responsible} readOnly />
        </label>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <div className="dialog-actions">
          <button
            type="button"
            className="secondary"
            data-dialog-close
            onClick={close}
          >
            Cancelar
          </button>
          <button className="primary" type="submit">
            <Check size={16} />
            {isGuidance ? "Adicionar orientação" : "Salvar registro"}
          </button>
        </div>
      </form>
    </Dialog>
  );
}
