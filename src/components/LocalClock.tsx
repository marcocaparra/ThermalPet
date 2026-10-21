import { useEffect, useState } from "react";
import { CalendarDays } from "lucide-react";
export function LocalClock() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  return (
    <time
      className="local-clock"
      dateTime={new Date(now).toISOString()}
      title="Horário atual · America/Sao_Paulo"
    >
      <CalendarDays size={15} /><span className="clock-label">Relógio local · Brasília</span>
      <span className="clock-value">
      {new Intl.DateTimeFormat("pt-BR", {
        timeZone: "America/Sao_Paulo",
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      }).format(now)}{" "}
      ·{" "}
      {new Intl.DateTimeFormat("pt-BR", {
        timeZone: "America/Sao_Paulo",
        hour: "2-digit",
        minute: "2-digit",
      }).format(now)}
      </span>
    </time>
  );
}
