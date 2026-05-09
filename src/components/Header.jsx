export default function Header({ projetNom, setProjetNom, onglet, setOnglet, onRetour }) {
  const onglets = [
    { id: "formulaire", label: "➕ Saisie" },
    { id: "tableau", label: "📊 Tableau" },
    { id: "matrice", label: "🎯 Matrice" },
    { id: "dashboard", label: "📈 Dashboard" },
    { id: "pannes", label: "🔧 Pannes & Pareto" },
    { id: "maintenance", label: "📅 Plan Maintenance" },
  ];

  return (
    <div className="bg-blue-700 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <button onClick={onRetour}
              className="bg-blue-600 hover:bg-blue-500 px-3 py-2 rounded-lg text-sm transition">
              ← Projets
            </button>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">🏭 Plateforme AMDEC</h1>
              <p className="text-blue-200 text-sm">Analyse des Modes de Défaillance, Effets et Criticité</p>
            </div>
          </div>
          <input
            value={projetNom}
            onChange={(e) => setProjetNom(e.target.value)}
            placeholder="📁 Nom du projet..."
            className="bg-blue-600 text-white placeholder-blue-300 border border-blue-500 rounded-lg px-4 py-2 text-sm w-full md:w-72 focus:outline-none focus:ring-2 focus:ring-white"
          />
        </div>
        <div className="flex gap-2 mt-4 flex-wrap">
          {onglets.map((o) => (
            <button key={o.id} onClick={() => setOnglet(o.id)}
              className={`px-4 py-2 rounded-t-lg text-sm font-medium transition ${
                onglet === o.id ? "bg-white text-blue-700" : "text-blue-200 hover:bg-blue-600"
              }`}>
              {o.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}