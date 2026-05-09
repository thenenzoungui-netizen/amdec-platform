import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { getCouleurCriticite } from "../data";

export default function Dashboard({ composants }) {
  if (composants.length === 0) {
    return (
      <div className="bg-white rounded-2xl shadow-md p-12 text-center text-gray-400">
        <div className="text-5xl mb-3">📈</div>
        <p className="text-lg">Aucune donnée à afficher</p>
      </div>
    );
  }

  const critique = composants.filter(c => c.criticite >= 80).length;
  const significatif = composants.filter(c => c.criticite >= 40 && c.criticite < 80).length;
  const acceptable = composants.filter(c => c.criticite < 40).length;
  const maxCriticite = Math.max(...composants.map(c => c.criticite));
  const moyenneCriticite = Math.round(composants.reduce((s, c) => s + c.criticite, 0) / composants.length);

  const stats = [
    { label: "Total composants", value: composants.length, couleur: "text-blue-600", bg: "bg-blue-50" },
    { label: "🔴 Critique", value: critique, couleur: "text-red-600", bg: "bg-red-50" },
    { label: "🟠 Significatif", value: significatif, couleur: "text-orange-600", bg: "bg-orange-50" },
    { label: "🟢 Acceptable", value: acceptable, couleur: "text-green-600", bg: "bg-green-50" },
    { label: "Criticité max", value: maxCriticite, couleur: "text-purple-600", bg: "bg-purple-50" },
    { label: "Criticité moyenne", value: moyenneCriticite, couleur: "text-gray-600", bg: "bg-gray-50" },
  ];

  const dataChart = composants
    .sort((a, b) => b.criticite - a.criticite)
    .map(c => ({ name: c.nom.length > 12 ? c.nom.slice(0, 12) + "…" : c.nom, criticite: c.criticite, hex: getCouleurCriticite(c.criticite).hex }));

  return (
    <div className="space-y-6">
      {/* Statistiques */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {stats.map(({ label, value, couleur, bg }) => (
          <div key={label} className={`${bg} rounded-2xl p-5 shadow-sm`}>
            <p className="text-xs text-gray-500 mb-1">{label}</p>
            <p className={`text-4xl font-bold ${couleur}`}>{value}</p>
          </div>
        ))}
      </div>

      {/* Graphique */}
      <div className="bg-white rounded-2xl shadow-md p-6">
        <h2 className="text-lg font-semibold text-gray-700 mb-4">📊 Criticité par composant</h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={dataChart} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
            <XAxis dataKey="name" tick={{ fontSize: 11 }} />
            <YAxis domain={[0, 1000]} tick={{ fontSize: 11 }} />
            <Tooltip formatter={(v) => [`Criticité : ${v}`]} />
            <Bar dataKey="criticite" radius={[6, 6, 0, 0]}>
              {dataChart.map((entry, i) => <Cell key={i} fill={entry.hex} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Top 3 priorités */}
      <div className="bg-white rounded-2xl shadow-md p-6">
        <h2 className="text-lg font-semibold text-gray-700 mb-4">⚠️ Priorités d'intervention</h2>
        <div className="space-y-3">
          {composants.sort((a, b) => b.criticite - a.criticite).slice(0, 5).map((c, i) => {
            const { bg, text } = getCouleurCriticite(c.criticite);
            return (
              <div key={c.id} className="flex items-center gap-4 p-3 rounded-xl border border-gray-100">
                <span className="text-2xl font-bold text-gray-300">#{i + 1}</span>
                <div className="flex-1">
                  <p className="font-semibold text-gray-800">{c.nom}</p>
                  <p className="text-xs text-gray-500">{c.action || "Aucune action définie"}</p>
                </div>
                <span className={`px-3 py-1 rounded-full font-bold text-sm ${bg} ${text}`}>{c.criticite}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}