import { Check, X } from "lucide-react";
export function Toast({
  message,
  close,
}: {
  message: string;
  close: () => void;
}) {
  return message ? (
    <div className="toast" role="status">
      <Check size={17} />
      <span>{message}</span>
      <button aria-label="Fechar notificação" onClick={close}>
        <X size={15} />
      </button>
    </div>
  ) : null;
}
