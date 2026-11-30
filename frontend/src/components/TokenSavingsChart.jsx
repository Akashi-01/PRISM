import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend,
} from "recharts";

/* Custom tooltip that shows Before / After tokens and percent saved */
function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const before = payload.find((p) => p.dataKey === "before")?.value ?? "–";
  const after = payload.find((p) => p.dataKey === "after")?.value ?? "–";
  const pct = payload[0]?.payload?.percentSaved;
  return (
    <div className="rounded-xl border border-white/15 bg-[#141b2e]/98 px-4 py-3 shadow-elevated text-xs backdrop-blur-2xl">
      <p className="font-extrabold text-white mb-2">{label}</p>
      <div className="space-y-1.5">
        <p className="text-slate-400 flex justify-between gap-5">
          <span>Before:</span> <strong className="text-slate-200 font-mono">{before} tokens</strong>
        </p>
        <p className="text-slate-400 flex justify-between gap-5">
          <span>After:</span> <strong className="text-white font-mono">{after} tokens</strong>
        </p>
        {pct != null && (
          <p className={`font-bold pt-1.5 border-t border-white/10 ${pct > 0 ? "text-emerald-300" : "text-amber-300"}`}>
            {pct > 0 ? "Saved" : "Expanded"} {Math.abs(pct).toFixed(1)}%
          </p>
        )}
      </div>
    </div>
  );
}

export default function TokenSavingsChart({ runs }) {
  if (!runs?.length) {
    return <p className="text-sm text-slate-400">No runs yet. Analyze a prompt to see the chart.</p>;
  }

  const data = [...runs].reverse().map((r, i) => ({
    run: `#${i + 1}`,
    before: r.tokensBefore,
    after: r.tokensAfter,
    percentSaved: Number(r.percentSaved),
  }));

  const maxVal = Math.max(...data.map((d) => Math.max(d.before ?? 0, d.after ?? 0)));
  const yStep = maxVal <= 50 ? 10 : maxVal <= 200 ? 25 : maxVal <= 500 ? 50 : 100;
  const yMax = Math.ceil(maxVal / yStep) * yStep;
  const tickInterval = data.length <= 15 ? 0 : data.length <= 30 ? 1 : 2;

  const MIN_PX_PER_BAR = 46;
  const chartMinWidth = Math.max(data.length * MIN_PX_PER_BAR, 500);

  return (
    <div className="glass p-6 sm:p-7 animate-fade-in shadow-elevated">
      <div className="mb-4">
        <h2 className="text-base sm:text-lg font-bold text-white">Token usage per run</h2>
        <p className="text-xs text-slate-300 mt-0.5">Original vs optimized prompt token count across runs</p>
      </div>
      <div className="h-80 overflow-x-auto">
        <div style={{ width: `${chartMinWidth}px`, height: "100%" }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} barCategoryGap="25%" barGap={4}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.08)" />
              <XAxis
                dataKey="run"
                interval={tickInterval}
                tick={{ fontSize: 11, fill: '#94a3b8' }}
                tickMargin={8}
                axisLine={{ stroke: 'rgba(255,255,255,0.12)' }}
              />
              <YAxis
                domain={[0, yMax]}
                tickCount={6}
                tick={{ fontSize: 11, fill: '#94a3b8' }}
                axisLine={{ stroke: 'rgba(255,255,255,0.12)' }}
                label={{ value: "tokens", angle: -90, position: "insideLeft", style: { fontSize: 11, fill: '#94a3b8' } }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: 12, paddingTop: 10 }} />
              <Bar dataKey="after" name="After" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
              <Bar dataKey="before" name="Before" fill="#3b82f6" opacity={0.65} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      <p className="mt-4 text-xs text-slate-400">
        Longer prompts benefit most from compression. Very short prompts may grow when context and structure are automatically enriched.
      </p>
    </div>
  );
}
