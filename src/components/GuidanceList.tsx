import { useSession } from "../session-context";
import { date, time, newestFirst } from "../domain";
export function GuidanceList({ limit = 200 }: { limit?: number }) {
  const { state } = useSession();
  return (
    <ol className="guidance-list">
      {newestFirst(state.guidances)
        .slice(0, limit)
        .map((g) => (
          <li key={g.id}>
            <p>{g.text}</p>
            <span>
              {date(g.time)} · {time(g.time)} · {g.author}
            </span>
          </li>
        ))}
    </ol>
  );
}
