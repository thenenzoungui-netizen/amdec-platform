import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const getFrequence = (criticite, pannes, nom) => {
  const nbPannes = pannes.filter(p => p.composant === nom).length;
  if (criticite >= 80 || nbPannes >= 3) return { label: "Mensuelle", jours: 30, priorite: "🔴 Haute" };
  if (criticite >= 40 || nbPannes >= 2) return { label: "Trimestrielle", jours: 90, priorite: "🟠 Moyenne" };
  return { label: "Semestrielle", jours: 180, priorite: "🟢 Basse" };
};

const getActions = (modeDefaillance, fonction) => {
  const mode = (modeDefaillance || "").toLowerCase();
  const fonc = (fonction || "").toLowerCase();
  if (mode.includes("usure") || fonc.includes("rotat")) return ["Contrôle usure et jeu", "Lubrification", "Vérification alignement", "Mesure vibrations"];
  if (mode.includes("surchauffe") || mode.includes("thermique")) return ["Contrôle température", "Nettoyage ventilation", "Vérification refroidissement", "Test isolation électrique"];
  if (mode.includes("rupture") || mode.includes("courroie") || mode.includes("câble")) return ["Contrôle tension", "Inspection visuelle fissures", "Vérification alignement poulies", "Remplacement préventif"];
  if (mode.includes("corrosion") || mode.includes("oxydation")) return ["Inspection visuelle", "Traitement anticorrosion", "Vérification étanchéité", "Contrôle humidité"];
  if (mode.includes("fuite") || mode.includes("hydraulique")) return ["Contrôle joints", "Vérification pression", "Inspection canalisations", "Test étanchéité"];
  return ["Inspection visuelle générale", "Nettoyage", "Contrôle fixations", "Test fonctionnel"];
};

const prochaineDateMaintenance = (jours) => {
  const date = new Date();
  date.setDate(date.getDate() + jours);
  return date.toLocaleDateString("fr-FR");
};

export default function Maintenance({ composants, pannes, projetNom }) {
  const plan = composants.map(c => {
    const { label, jours, priorite } = getFrequence(c.criticite, pannes, c.nom);
    const actions = getActions(c.modeDefaillance, c.fonction);
    return { ...c, frequence: label, jours, priorite, actions, prochaine: prochaineDateMaintenance(jours) };
  }).sort((a, b) => a.jours - b.jours);

  const exportPDF = () => {
    const doc = new jsPDF({ orientation: "landscape" });

    doc.setFontSize(20);
    doc.setTextColor(30, 80, 180);
    doc.text("Plan de Maintenance Préventive", 14, 18);
    doc.setFontSize(11);
    doc.setTextColor(100);
    doc.text(`Projet : ${projetNom || "Non défini"}`, 14, 27);
    doc.text(`Date d'édition : ${new Date().toLocaleDateString("fr-FR")}`, 14, 33);
    doc.text(`Nombre de composants : ${composants.length}`, 14, 39);

    autoTable(doc, {
      startY: 46,
      head: [["Composant", "Mode de défaillance", "Priorité", "Fréquence", "Prochaine intervention", "Actions de maintenance"]],
      body: plan.map(c => [
        c.nom,
        c.modeDefaillance,
        c.priorite.replace(/[^\w\s]/gi, ""),
        c.frequence,
        c.prochaine,
        c.actions.join(" | "),
      ]),
      styles: { fontSize: 8, cellPadding: 3 },
      headStyles: { fillColor: [30, 80, 180], fontStyle: "bold" },
      columnStyles: { 5: { cellWidth: 80 } },
      didParseCell: (data) => {
        if (data.column.index === 2 && data.section === "body") {
          const val = data.cell.raw;
          if (val.includes("Haute")) data.cell.styles.fillColor = [255, 200, 200];
          else if (val.includes("Moyenne")) data.cell.styles.fillColor = [255, 225, 190];
          else data.cell.styles.fillColor = [200, 245, 200];
        }
      },
    });

    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(150);
      doc.text(`Page ${i} / ${pageCount} — Plateforme AMDEC`, 14, doc.internal.pageSize.height - 8);
    }

    doc.save(`PMP_${projetNom || "maintenance"}.pdf`);
  };

  if (composants.length === 0) {
    return (
      <div className="bg-white rounded-2xl shadow-md p-12 text-center text-gray-400">
        <div className="text-5xl mb-3">🔧</div>
        <p className="text-lg">Aucun composant dans l'AMDEC</p>
        <p className="text-sm mt-1">Ajoutez des composants pour générer le plan</p>
      </div>
    );
  }

  const haute = plan.filter(c => c.jours === 30).length;
  const moyenne = plan.filter(c => c.jours === 90).length;
  const basse = plan.filter(c => c.jours === 180).length;

  return (
    <div className="space-y-6">

      {/* Statistiques */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-red-50 rounded-2xl p-5 text-center shadow-sm">
          <p className="text-xs text-gray-500 mb-1">🔴 Priorité Haute</p>
          <p className="text-4xl font-bold text-red-600">{haute}</p>
          <p className="text-xs text-gray-400 mt-1">Mensuelle</p>
        </div>
        <div className="bg-orange-50 rounded-2xl p-5 text-center shadow-sm">
          <p className="text-xs text-gray-500 mb-1">🟠 Priorité Moyenne</p>
          <p className="text-4xl font-bold text-orange-600">{moyenne}</p>
          <p className="text-xs text-gray-400 mt-1">Trimestrielle</p>
        </div>
        <div className="bg-green-50 rounded-2xl p-5 text-center shadow-sm">
          <p className="text-xs text-gray-500 mb-1">🟢 Priorité Basse</p>
          <p className="text-4xl font-bold text-green-600">{basse}</p>
          <p className="text-xs text-gray-400 mt-1">Semestrielle</p>
        </div>
      </div>

      {/* Plan */}
      <div className="bg-white rounded-2xl shadow-md p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-lg font-semibold text-gray-700">🔧 Plan de Maintenance Préventive</h2>
            <p className="text-sm text-gray-400 mt-1">Généré automatiquement depuis l'AMDEC et l'historique des pannes</p>
          </div>
          <button onClick={exportPDF}
            className="bg-green-600 hover:bg-green-700 text-white px-5 py-2 rounded-xl text-sm font-semibold transition shadow">
            📄 Exporter PDF
          </button>
        </div>

        <div className="space-y-4">
          {plan.map((c) => (
            <div key={c.id} className="border border-gray-100 rounded-2xl p-5 hover:shadow-md transition">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
                <div>
                  <h3 className="font-bold text-gray-800 text-lg">{c.nom}</h3>
                  <p className="text-sm text-gray-500">{c.modeDefaillance}</p>
                </div>
                <div className="flex gap-3 flex-wrap">
                  <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                    c.jours === 30 ? "bg-red-100 text-red-600" :
                    c.jours === 90 ? "bg-orange-100 text-orange-600" :
                    "bg-green-100 text-green-600"
                  }`}>{c.priorite}</span>
                  <span className="px-3 py-1 rounded-full text-sm font-semibold bg-blue-100 text-blue-600">
                    📅 {c.frequence}
                  </span>
                  <span className="px-3 py-1 rounded-full text-sm font-semibold bg-gray-100 text-gray-600">
                    ⏰ Prochaine : {c.prochaine}
                  </span>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-gray-500 mb-2">ACTIONS À EFFECTUER :</p>
                <div className="flex flex-wrap gap-2">
                  {c.actions.map((action, i) => (
                    <span key={i} className="bg-gray-50 border border-gray-200 text-gray-600 text-xs px-3 py-1 rounded-lg">
                      ✓ {action}
                    </span>
                  ))}
                </div>
              </div>

              {c.action && (
                <div className="mt-3 bg-blue-50 rounded-xl px-4 py-2">
                  <p className="text-xs text-blue-600"><span className="font-semibold">Action AMDEC :</span> {c.action}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}