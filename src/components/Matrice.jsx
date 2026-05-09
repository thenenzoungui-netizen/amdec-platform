import { getCouleurCriticite } from "../data";

export default function Matrice({ composants }) {
  if (composants.length === 0) {
    return (
      <div className="bg-white rounded-2xl shadow-md p-12 text-center text-gray-400">
        <div className="text-5xl mb-3">🎯</div>
        <p className="text-lg">Aucun composant à afficher</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-md p-6">
      <h2 className="text-lg font-semibold text-gray-700 mb-6">🎯 Matrice de Criticité (G vs F)</h2>
      <div className="flex gap-6">
        {/* Axe Y */}
        <div className="flex flex-col justify-between text-xs text-gray-400 text-right pr-2 py-1" style={{ height: 400 }}>
          {[10,9,8,7,6,5,4,3,2,1].map(n => <span key={n}>{n}</span>)}
        </div>

        {/* Grille */}
        <div className="flex-1 relative" style={{ height: 400 }}>
          {/* Zones colorées */}
          <div className="absolute inset-0 grid" style={{ gridTemplateColumns: "repeat(10, 1fr)", gridTemplateRows: "repeat(10, 1fr)" }}>
            {Array.from({ length: 100 }, (_, i) => {
              const col = i % 10 + 1; // F
              const row = 10 - Math.floor(i / 10); // G
              const val = col * row;
              const bg = val >= 80 ? "bg-red-100" : val >= 40 ? "bg-orange-100" : "bg-green-100";
              return <div key={i} className={`${bg} border border-white`} />;
            })}
          </div>

          {/* Points composants */}
          {composants.map((c) => {
            const x = ((Number(c.F) - 1) / 9) * 100;
            const y = ((10 - Number(c.G)) / 9) * 100;
            const { hex } = getCouleurCriticite(c.criticite);
            return (
              <div key={c.id}
                className="absolute transform -translate-x-1/2 -translate-y-1/2 group cursor-pointer"
                style={{ left: `${x}%`, top: `${y}%` }}>
                <div className="w-4 h-4 rounded-full border-2 border-white shadow-md"
                  style={{ backgroundColor: hex }} />
                <div className="absolute bottom-5 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-xs rounded px-2 py-1 whitespace-nowrap opacity-0 group-hover:opacity-100 transition z-10">
                  {c.nom} — C={c.criticite}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Axe X */}
      <div className="flex justify-between text-xs text-gray-400 mt-2 ml-8">
        {[1,2,3,4,5,6,7,8,9,10].map(n => <span key={n}>{n}</span>)}
      </div>
      <p className="text-center text-xs text-gray-400 mt-1">Fréquence (F) →</p>

      {/* Légende */}
      <div className="flex gap-6 justify-center mt-6">
        {[
          { label: "Critique (≥80)", bg: "bg-red-100", text: "text-red-600" },
          { label: "Significatif (40-79)", bg: "bg-orange-100", text: "text-orange-600" },
          { label: "Acceptable (<40)", bg: "bg-green-100", text: "text-green-600" },
        ].map(({ label, bg, text }) => (
          <div key={label} className={`flex items-center gap-2 px-3 py-1 rounded-full ${bg}`}>
            <div className={`w-3 h-3 rounded-full ${text.replace("text", "bg")}`} />
            <span className={`text-xs font-medium ${text}`}>{label}</span>
          </div>
        ))}
      </div>

      {/* Liste composants */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-3">
        {composants.sort((a,b) => b.criticite - a.criticite).map((c) => {
          const { bg, text, hex } = getCouleurCriticite(c.criticite);
          return (
            <div key={c.id} className={`flex items-center justify-between px-4 py-3 rounded-xl ${bg}`}>
              <div>
                <p className={`font-semibold text-sm ${text}`}>{c.nom}</p>
                <p className="text-xs text-gray-500">{c.modeDefaillance}</p>
              </div>
              <span className={`font-bold text-lg ${text}`}>{c.criticite}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}