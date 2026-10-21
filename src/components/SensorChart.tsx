import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useSession } from "../session-context";
import { temp, time } from "../domain";
export function SensorChart({ compact = false }: { compact?: boolean }) {
  const { state } = useSession();
  const last = state.samples.at(-1)!;
  return (
    <>
      <div className="chart-legend">
        <span>
          <i />
          Sensor 1
        </span>
        <span>
          <i className="dashed" />
          Sensor 2
        </span>
        <span className="chart-unit">Temperatura da manta (°C)</span>
      </div>
      <div
        className="sensor-chart"
        style={{ height: compact ? 205 : 260 }}
        role="img"
        aria-label={`Evolução dos sensores da manta. Última leitura: sensor 1 ${temp(last.s1)}, sensor 2 ${temp(last.s2)}.`}
      >
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={state.samples}
            margin={{ top: 15, right: 16, bottom: 4, left: -20 }}
          >
            <CartesianGrid vertical={false} stroke="#e9ebed" />
            <XAxis
              dataKey="time"
              tickFormatter={(v) => time(Number(v)).slice(0, 5)}
              minTickGap={65}
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 12, fill: "#72767c" }}
            />
            <YAxis
              domain={[36.3, 37.4]}
              ticks={[36.4, 36.6, 36.8, 37, 37.2, 37.4]}
              tickFormatter={(v) => Number(v).toFixed(1).replace(".", ",")}
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 12, fill: "#72767c" }}
            />
            <Tooltip
              labelFormatter={(v) => time(Number(v))}
              formatter={(value, name) => [
                temp(Number(value)),
                name === "s1" ? "Sensor 1" : "Sensor 2",
              ]}
              contentStyle={{
                borderRadius: 12,
                border: "1px solid #e8e9eb",
                fontSize: 12,
              }}
            />
            <Line
              type="monotone"
              dataKey="s1"
              stroke="#ce4800"
              strokeWidth={2.5}
              dot={false}
              isAnimationActive={false}
              animationDuration={220}
              animationEasing="ease-in-out"
            />
            <Line
              type="monotone"
              dataKey="s2"
              stroke="#4d555d"
              strokeDasharray="5 4"
              strokeWidth={2}
              dot={false}
              isAnimationActive={false}
              animationDuration={220}
              animationEasing="ease-in-out"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </>
  );
}
