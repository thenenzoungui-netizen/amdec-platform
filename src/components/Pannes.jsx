import { useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Line, Legend } from "recharts";

const panneVide = { date: "", composant: "", cause: "", duree: "", cout: "" };

const toutesLesCauses = [
  "Manque de lubrification", "Surcharge mécanique", "Surcharge électrique",
  "Surchauffe", "Usure normale", "Usure prématurée", "Mauvais réglage",
  "Vibrations excessives", "Corrosion", "Oxydation", "Choc mécanique",
  "Fatigue de contact", "Contamination", "Mauvais montage", "Corps étranger",
  "Tension incorrecte", "Désalignement", "Glissement", "Rupture par fatigue",
  "Court-circuit", "Défaut de ventilation", "Humidité", "Cavitation",
  "Usure des joints", "Fuite interne", "Fuite de joint", "Surpression",
  "Corrosion de tige", "Blocage mécanique", "Manque d'huile",
  "Usure des engrenages", "Jeu excessif", "Défaut d'étanchéité",
  "Encrassement", "Déséquilibre", "Fluage", "Délaminage",
];

export default function Pannes({ pannes, composants, onAjouter, onSupprimer, onModifier }) {
  const [form, setForm] = useState(panneVide);
  const [erreur, setErreur] = useState("");
  const [ongletLocal, setOngletLocal] = useState("saisie");
  const [causeSearch, setCauseSearch] = useState("");
  const [causeDropdown, setCauseDropdown] = useState(false);
  const [editId, setEditId] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [editCauseSearch, setEditCauseSearch] = useState("");
  const [editCauseDropdown, setEditCauseDropdown] = useState(false);

  const causesFiltrees = toutesLesCauses.filter(c =>
    c.toLowerCase().includes(causeSearch.toLowerCase()) && causeSearch.length > 0
  );

  const causesEditFiltrees = toutesLesCauses.filter(c =>
    c.toLowerCase().includes(editCauseSearch.toLowerCase()) && editCauseSearch.length > 0
  );

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const ajouter = () => {
    if (!form.date || !form.composant) { setErreur("Date et composant sont obligatoires."); return; }
    setErreur("");
    onAjouter({ ...form, id: Date.now(), duree: Number(form.duree), cout: Number(form.cout) });
    setForm(panneVide);
    setCauseSearch("");
  };

  const commencerEdition = (p) => {
    setEditId(p.id);
    setEditForm({ ...p });
    setEditCauseSearch(p.cause || "");
    setEditCauseDropdown(false);
  };

  const annulerEdition = () => {
    setEditId(null);
    setEditForm({});
    setEditCauseSearch("");
    setEditCauseDropdown(false);
  };

  const sauvegarderEdition = () => {
    onModifier({ ...editForm, duree: Number(editForm.duree), cout: Number(editForm.cout) });
    setEditId(null);
    setEditForm({});
    setEditCauseSearch("");
    setEditCauseDropdown(false);
  };

  const handleEditChange = (e) => setEditForm({ ...editForm, [e.target.name]: e.target.value });

  // Calcul Pareto
  const frequences = {};
  pannes.forEach(p => { frequences[p.composant] = (frequences[p.composant] || 0) + 1; });
  const totalPannes = pannes.length;
  const dataPareto = Object.entries(frequences)
    .sort((a, b) => b[1] - a[1])
    .map(([nom, freq], i, arr) => {
      const cumul = arr.slice(0, i + 1).reduce((s, [, f]) => s + f, 0);
      const pct = Math.round((cumul / totalPannes) * 100);
      return { nom, freq, pct };
    });

  const dataABC = dataPareto.map(d => ({
    ...d,
    classe: d.pct <= 80 ? "A" : d.pct <= 95 ? "B" : "C",
    couleur: d.pct <= 80 ? "#ef4444" : d.pct <= 95 ? "#f97316" : "#22c55e",
  }));

  const onglets = [
    { id: "saisie", label: "➕ Saisie" },
    { id: "historique", label: "📋 Historique" },
    { id: "pareto", label: "📊 Pareto" },
    { id: "abc", label: "🔤 ABC" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex gap-2 flex-wrap">
        {onglets.map(o => (
          <button key={o.id} onClick={() => setOngletLocal(o.id)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition ${
              ongletLocal === o.id ? "bg-blue-600 text-white shadow" : "bg-white text-gray-600 hover:bg-gray-100"
            }`}>
            {o.label}
          </button>
        ))}
      </div>

      {/* Saisie */}
      {ongletLocal === "saisie" && (
        <div className="bg-white rounded-2xl shadow-md p-6">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">➕ Enregistrer une panne</h2>
          {erreur && <div className="bg-red-50 text-red-600 text-sm px-4 py-2 rounded-lg mb-4">{erreur}</div>}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Date de la panne *</label>
              <input type="date" name="date" value={form.date} onChange={handleChange}
                className="border border-gray-200 rounded-lg p-3 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-400" />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Composant concerné *</label>
              <select name="composant" value={form.composant} onChange={handleChange}
                className="border border-gray-200 rounded-lg p-3 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-400">
                <option value="">-- Sélectionner --</option>
                {composants.map(c => <option key={c.id} value={c.nom}>{c.nom}</option>)}
                <option value="Autre">Autre</option>
              </select>
            </div>

            {/* Cause intelligente */}
            <div className="md:col-span-2 relative">
              <label className="text-xs text-gray-500 mb-1 block">Cause de la panne</label>
              <input
                value={causeSearch}
                onChange={(e) => {
                  setCauseSearch(e.target.value);
                  setForm({ ...form, cause: e.target.value });
                  setCauseDropdown(true);
                }}
                onFocus={() => setCauseDropdown(true)}
                onBlur={() => setTimeout(() => setCauseDropdown(false), 150)}
                placeholder="🔍 Rechercher ou saisir une cause..."
                className="border border-gray-200 rounded-lg p-3 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
              {causeDropdown && causesFiltrees.length > 0 && (
                <div className="absolute z-10 w-full bg-white border border-gray-200 rounded-xl shadow-lg mt-1 max-h-48 overflow-y-auto">
                  {causesFiltrees.map((cause, i) => (
                    <div key={i}
                      onMouseDown={() => {
                        setForm({ ...form, cause });
                        setCauseSearch(cause);
                        setCauseDropdown(false);
                      }}
                      className="px-4 py-2 text-sm hover:bg-blue-50 cursor-pointer text-gray-700">
                      {cause}
                    </div>
                  ))}
                </div>
              )}
              {form.cause && (
                <p className="text-xs text-blue-600 mt-1">✓ Cause : <span className="font-semibold">{form.cause}</span></p>
              )}
            </div>

            <div>
              <label className="text-xs text-gray-500 mb-1 block">Durée d'arrêt (heures)</label>
              <input type="number" name="duree" value={form.duree} onChange={handleChange}
                placeholder="Ex: 4"
                className="border border-gray-200 rounded-lg p-3 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-400" />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Coût estimé (MAD)</label>
              <input type="number" name="cout" value={form.cout} onChange={handleChange}
                placeholder="Ex: 5000"
                className="border border-gray-200 rounded-lg p-3 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-400" />
            </div>
          </div>
          <div className="mt-6 flex justify-end">
            <button onClick={ajouter}
              className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl font-semibold transition shadow">
              Enregistrer ✓
            </button>
          </div>
        </div>
      )}

      {/* Historique */}
      {ongletLocal === "historique" && (
        <div className="bg-white rounded-2xl shadow-md p-6">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">📋 Historique — {pannes.length} enregistrement(s)</h2>
          {pannes.length === 0 ? (
            <div className="text-center text-gray-400 py-12">
              <div className="text-5xl mb-3">📭</div>
              <p>Aucune panne enregistrée</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="bg-blue-50 text-blue-700">
                    {["Date", "Composant", "Cause", "Durée (h)", "Coût (MAD)", ""].map((h, i) => (
                      <th key={i} className="px-3 py-3 font-semibold">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[...pannes].sort((a, b) => new Date(b.date) - new Date(a.date)).map((p) => {
                    const enEdition = editId === p.id;
                    return (
                      <tr key={p.id} className={`border-t transition ${enEdition ? "bg-blue-50" : "hover:bg-gray-50"}`}>
                        {enEdition ? (
                          <>
                            <td className="px-2 py-2">
                              <input type="date" name="date" value={editForm.date}
                                onChange={handleEditChange}
                                className="border rounded-lg px-2 py-1 text-xs w-full" />
                            </td>
                            <td className="px-2 py-2">
                              <select name="composant" value={editForm.composant}
                                onChange={handleEditChange}
                                className="border rounded-lg px-2 py-1 text-xs w-full">
                                {composants.map(c => <option key={c.id} value={c.nom}>{c.nom}</option>)}
                                <option value="Autre">Autre</option>
                              </select>
                            </td>
                            <td className="px-2 py-2 relative">
                              <input
                                value={editCauseSearch}
                                onChange={(e) => {
                                  setEditCauseSearch(e.target.value);
                                  setEditForm({ ...editForm, cause: e.target.value });
                                  setEditCauseDropdown(true);
                                }}
                                onFocus={() => setEditCauseDropdown(true)}
                                onBlur={() => setTimeout(() => setEditCauseDropdown(false), 150)}
                                placeholder="🔍 Cause..."
                                className="border rounded-lg px-2 py-1 text-xs w-full"
                              />
                              {editCauseDropdown && causesEditFiltrees.length > 0 && (
                                <div className="absolute z-10 w-48 bg-white border border-gray-200 rounded-xl shadow-lg mt-1 max-h-36 overflow-y-auto">
                                  {causesEditFiltrees.map((cause, i) => (
                                    <div key={i}
                                      onMouseDown={() => {
                                        setEditForm({ ...editForm, cause });
                                        setEditCauseSearch(cause);
                                        setEditCauseDropdown(false);
                                      }}
                                      className="px-3 py-2 text-xs hover:bg-blue-50 cursor-pointer">
                                      {cause}
                                    </div>
                                  ))}
                                </div>
                              )}
                            </td>
                            <td className="px-2 py-2">
                              <input type="number" name="duree" value={editForm.duree}
                                onChange={handleEditChange}
                                className="border rounded-lg px-2 py-1 w-16 text-xs" />
                            </td>
                            <td className="px-2 py-2">
                              <input type="number" name="cout" value={editForm.cout}
                                onChange={handleEditChange}
                                className="border rounded-lg px-2 py-1 w-24 text-xs" />
                            </td>
                            <td className="px-2 py-2">
                              <div className="flex gap-1">
                                <button onClick={sauvegarderEdition}
                                  className="bg-green-500 hover:bg-green-600 text-white px-2 py-1 rounded-lg text-xs">✓</button>
                                <button onClick={annulerEdition}
                                  className="bg-gray-300 hover:bg-gray-400 text-gray-700 px-2 py-1 rounded-lg text-xs">✕</button>
                              </div>
                            </td>
                          </>
                        ) : (
                          <>
                            <td className="px-3 py-3">{new Date(p.date).toLocaleDateString("fr-FR")}</td>
                            <td className="px-3 py-3 font-medium">{p.composant}</td>
                            <td className="px-3 py-3 text-gray-500">{p.cause}</td>
                            <td className="px-3 py-3 text-center">{p.duree}h</td>
                            <td className="px-3 py-3 text-center">{Number(p.cout).toLocaleString()} MAD</td>
                            <td className="px-3 py-3">
                              <div className="flex gap-2">
                                <button onClick={() => commencerEdition(p)}
                                  className="text-blue-400 hover:text-blue-600 transition text-sm">✏️</button>
                                <button onClick={() => onSupprimer(p.id)}
                                  className="text-red-300 hover:text-red-600 transition">✕</button>
                              </div>
                            </td>
                          </>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot className="bg-gray-50 font-semibold">
                  <tr>
                    <td className="px-3 py-3" colSpan={3}>Total</td>
                    <td className="px-3 py-3 text-center">{pannes.reduce((s, p) => s + Number(p.duree), 0)}h</td>
                    <td className="px-3 py-3 text-center">{pannes.reduce((s, p) => s + Number(p.cout), 0).toLocaleString()} MAD</td>
                    <td></td>
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Pareto */}
      {ongletLocal === "pareto" && (
        <div className="bg-white rounded-2xl shadow-md p-6">
          <h2 className="text-lg font-semibold text-gray-700 mb-2">📊 Diagramme de Pareto</h2>
          <p className="text-sm text-gray-400 mb-6">Loi 80/20 — 20% des composants causent 80% des pannes</p>
          {pannes.length === 0 ? (
            <div className="text-center text-gray-400 py-12">
              <div className="text-5xl mb-3">📊</div>
              <p>Aucune donnée disponible</p>
            </div>
          ) : (
            <>
              <ResponsiveContainer width="100%" height={350}>
                <BarChart data={dataPareto} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
                  <XAxis dataKey="nom" tick={{ fontSize: 11 }} />
                  <YAxis yAxisId="left" orientation="left" tick={{ fontSize: 11 }} />
                  <YAxis yAxisId="right" orientation="right" domain={[0, 100]}
                    tickFormatter={v => `${v}%`} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend />
                  <Bar yAxisId="left" dataKey="freq" name="Fréquence" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                  <Line yAxisId="right" type="monotone" dataKey="pct" name="% Cumulé"
                    stroke="#ef4444" strokeWidth={2} dot={{ r: 4 }} />
                </BarChart>
              </ResponsiveContainer>
              <div className="mt-4 p-4 bg-red-50 rounded-xl">
                <p className="text-sm font-semibold text-red-600">⚠️ Composants prioritaires (80% des pannes) :</p>
                <p className="text-sm text-gray-600 mt-1">
                  {dataABC.filter(d => d.classe === "A").map(d => d.nom).join(", ")}
                </p>
              </div>
            </>
          )}
        </div>
      )}

      {/* ABC */}
      {ongletLocal === "abc" && (
        <div className="bg-white rounded-2xl shadow-md p-6">
          <h2 className="text-lg font-semibold text-gray-700 mb-2">🔤 Classification ABC</h2>
          <p className="text-sm text-gray-400 mb-6">Priorisation des composants selon leur impact</p>
          {pannes.length === 0 ? (
            <div className="text-center text-gray-400 py-12">
              <div className="text-5xl mb-3">🔤</div>
              <p>Aucune donnée disponible</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-3 gap-4 mb-6">
                {[
                  { classe: "A", label: "Critiques", desc: "80% des pannes", bg: "bg-red-50", text: "text-red-600", border: "border-red-200" },
                  { classe: "B", label: "Significatifs", desc: "15% des pannes", bg: "bg-orange-50", text: "text-orange-600", border: "border-orange-200" },
                  { classe: "C", label: "Mineurs", desc: "5% des pannes", bg: "bg-green-50", text: "text-green-600", border: "border-green-200" },
                ].map(({ classe, label, desc, bg, text, border }) => (
                  <div key={classe} className={`${bg} border ${border} rounded-xl p-4 text-center`}>
                    <p className={`text-3xl font-bold ${text}`}>{classe}</p>
                    <p className={`font-semibold ${text} mt-1`}>{label}</p>
                    <p className="text-xs text-gray-400 mt-1">{desc}</p>
                    <p className="text-2xl font-bold text-gray-700 mt-2">
                      {dataABC.filter(d => d.classe === classe).length}
                    </p>
                    <p className="text-xs text-gray-400">composant(s)</p>
                  </div>
                ))}
              </div>
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="bg-blue-50 text-blue-700">
                    {["Rang", "Composant", "Pannes", "% Cumulé", "Classe", "Action recommandée"].map((h, i) => (
                      <th key={i} className="px-3 py-3 font-semibold">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {dataABC.map((d, i) => (
                    <tr key={d.nom} className="border-t hover:bg-gray-50">
                      <td className="px-3 py-3 text-gray-400">{i + 1}</td>
                      <td className="px-3 py-3 font-semibold">{d.nom}</td>
                      <td className="px-3 py-3 text-center">{d.freq}</td>
                      <td className="px-3 py-3 text-center">{d.pct}%</td>
                      <td className="px-3 py-3 text-center">
                        <span className="px-3 py-1 rounded-full font-bold text-sm"
                          style={{ backgroundColor: d.couleur + "22", color: d.couleur }}>
                          {d.classe}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-gray-500 text-xs">
                        {d.classe === "A" ? "🔴 Maintenance préventive systématique" :
                         d.classe === "B" ? "🟠 Surveillance régulière" :
                         "🟢 Maintenance corrective acceptable"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
        </div>
      )}
    </div>
  );
}