import { useSession } from "../session-context";
import { date, time, getGuidanceWindow } from "../domain";
export function GuidanceList({
  limit = 200,
  start = 0,
}: {
  limit?: number;
  start?: number;
}) {
  const { state } = useSession();
  return (
    <ol className="guidance-list">
      {getGuidanceWindow(state.guidances, limit, start).map((g) => (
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
