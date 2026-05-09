import { useState } from "react";
import { composantVide } from "../data";

export default function FormulaireAMDEC({ onAjouter }) {
  const [form, setForm] = useState(composantVide);
  const [erreur, setErreur] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const ajouter = () => {
    if (!form.nom.trim()) { setErreur("Le nom du composant est obligatoire."); return; }
    if (!form.modeDefaillance.trim()) { setErreur("Le mode de défaillance est obligatoire."); return; }
    setErreur("");
    const criticite = Number(form.F) * Number(form.G) * Number(form.D);
    onAjouter({ ...form, criticite, id: Date.now() });
    setForm(composantVide);
  };

  const criticite = form.F * form.G * form.D;
  const couleur = criticite >= 80 ? "text-red-600" : criticite >= 40 ? "text-orange-500" : "text-green-600";

  return (
    <div className="bg-white rounded-2xl shadow-md p-6">
      <h2 className="text-lg font-semibold text-gray-700 mb-4 border-b pb-2">➕ Nouveau composant</h2>

      {erreur && <div className="bg-red-50 text-red-600 text-sm px-4 py-2 rounded-lg mb-4">{erreur}</div>}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[
          { name: "nom", placeholder: "Nom du composant *  (ex: Roulement à billes)" },
          { name: "fonction", placeholder: "Fonction (ex: Supporter l'arbre rotatif)" },
          { name: "modeDefaillance", placeholder: "Mode de défaillance *  (ex: Usure prématurée)" },
          { name: "effet", placeholder: "Effet (ex: Vibrations excessives)" },
        ].map((f) => (
          <input key={f.name} name={f.name} value={form[f.name]}
            onChange={handleChange} placeholder={f.placeholder}
            className="border border-gray-200 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 w-full" />
        ))}
        <input name="action" value={form.action} onChange={handleChange}
          placeholder="Action corrective (ex: Remplacement préventif tous les 6 mois)"
          className="border border-gray-200 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 w-full md:col-span-2" />
      </div>

      <div className="grid grid-cols-3 gap-6 mt-6">
        {[
          { key: "F", label: "Fréquence", desc: "Probabilité d'occurrence" },
          { key: "G", label: "Gravité", desc: "Sévérité de l'effet" },
          { key: "D", label: "Détectabilité", desc: "Difficulté de détection" },
        ].map(({ key, label, desc }) => (
          <div key={key} className="bg-gray-50 rounded-xl p-4">
            <div className="flex justify-between items-center mb-1">
              <span className="text-sm font-semibold text-gray-700">{label} ({key})</span>
              <span className="text-xl font-bold text-blue-600">{form[key]}</span>
            </div>
            <p className="text-xs text-gray-400 mb-2">{desc}</p>
            <input type="range" min="1" max="10" name={key} value={form[key]}
              onChange={handleChange} className="w-full accent-blue-600" />
            <div className="flex justify-between text-xs text-gray-400 mt-1">
              <span>1</span><span>10</span>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 flex items-center justify-between bg-gray-50 rounded-xl px-6 py-4">
        <div>
          <span className="text-gray-500 text-sm">Criticité = F × G × D = </span>
          <span className={`text-3xl font-bold ml-2 ${couleur}`}>{criticite}</span>
          <span className="ml-3 text-sm text-gray-400">
            {criticite >= 80 ? "🔴 Critique" : criticite >= 40 ? "🟠 Significatif" : "🟢 Acceptable"}
          </span>
        </div>
        <button onClick={ajouter}
          className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl font-semibold transition shadow">
          Ajouter ✓
        </button>
      </div>
    </div>
  );
}