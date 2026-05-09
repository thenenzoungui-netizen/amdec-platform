import { useState } from "react";
import { getCouleurCriticite } from "../data";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export default function TableauAMDEC({ composants, onSupprimer, onModifier, projetNom }) {
  const [editId, setEditId] = useState(null);
  const [editForm, setEditForm] = useState({});

  const commencerEdition = (c) => {
    setEditId(c.id);
    setEditForm({ ...c });
  };

  const annulerEdition = () => {
    setEditId(null);
    setEditForm({});
  };

  const sauvegarderEdition = () => {
    const criticite = Number(editForm.F) * Number(editForm.G) * Number(editForm.D);
    onModifier({ ...editForm, criticite });
    setEditId(null);
    setEditForm({});
  };

  const handleEditChange = (e) => {
    setEditForm({ ...editForm, [e.target.name]: e.target.value });
  };

  const exportPDF = () => {
    const doc = new jsPDF({ orientation: "landscape" });
    doc.setFontSize(20);
    doc.setTextColor(30, 80, 180);
    doc.text("Rapport AMDEC", 14, 18);
    doc.setFontSize(11);
    doc.setTextColor(100);
    doc.text(`Projet : ${projetNom || "Non défini"}`, 14, 27);
    doc.text(`Date : ${new Date().toLocaleDateString("fr-FR")}`, 14, 33);
    doc.text(`Nombre de composants : ${composants.length}`, 14, 39);

    autoTable(doc, {
      startY: 46,
      head: [["Composant", "Fonction", "Mode de défaillance", "Effet", "F", "G", "D", "Criticité", "Action corrective"]],
      body: composants.map((c) => [c.nom, c.fonction, c.modeDefaillance, c.effet, c.F, c.G, c.D, c.criticite, c.action]),
      styles: { fontSize: 8, cellPadding: 3 },
      headStyles: { fillColor: [30, 80, 180], fontStyle: "bold" },
      columnStyles: { 7: { halign: "center", fontStyle: "bold" } },
      didParseCell: (data) => {
        if (data.column.index === 7 && data.section === "body") {
          const val = parseInt(data.cell.raw);
          if (val >= 80) data.cell.styles.fillColor = [255, 200, 200];
          else if (val >= 40) data.cell.styles.fillColor = [255, 225, 190];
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

    doc.save(`AMDEC_${projetNom || "rapport"}.pdf`);
  };

  if (composants.length === 0) {
    return (
      <div className="bg-white rounded-2xl shadow-md p-12 text-center text-gray-400">
        <div className="text-5xl mb-3">📋</div>
        <p className="text-lg">Aucun composant ajouté</p>
        <p className="text-sm mt-1">Allez dans l'onglet "Saisie" pour commencer</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-md p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold text-gray-700">
          📊 Tableau AMDEC — {composants.length} composant(s)
        </h2>
        <button onClick={exportPDF}
          className="bg-green-600 hover:bg-green-700 text-white px-5 py-2 rounded-xl text-sm font-semibold transition shadow">
          📄 Exporter PDF
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead>
            <tr className="bg-blue-50 text-blue-700">
              {["#", "Composant", "Fonction", "Mode de défaillance", "Effet", "F", "G", "D", "Criticité", "Action corrective", ""].map((h, i) => (
                <th key={i} className="px-3 py-3 font-semibold whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {composants.map((c, i) => {
              const { bg, text } = getCouleurCriticite(c.criticite);
              const enEdition = editId === c.id;

              return (
                <tr key={c.id} className={`border-t transition ${enEdition ? "bg-blue-50" : "hover:bg-gray-50"}`}>
                  <td className="px-3 py-2 text-gray-400">{i + 1}</td>

                  {enEdition ? (
                    <>
                      <td className="px-2 py-2"><input name="nom" value={editForm.nom} onChange={handleEditChange} className="border rounded-lg px-2 py-1 w-full text-xs" /></td>
                      <td className="px-2 py-2"><input name="fonction" value={editForm.fonction} onChange={handleEditChange} className="border rounded-lg px-2 py-1 w-full text-xs" /></td>
                      <td className="px-2 py-2"><input name="modeDefaillance" value={editForm.modeDefaillance} onChange={handleEditChange} className="border rounded-lg px-2 py-1 w-full text-xs" /></td>
                      <td className="px-2 py-2"><input name="effet" value={editForm.effet} onChange={handleEditChange} className="border rounded-lg px-2 py-1 w-full text-xs" /></td>
                      <td className="px-2 py-2"><input name="F" type="number" min="1" max="10" value={editForm.F} onChange={handleEditChange} className="border rounded-lg px-2 py-1 w-14 text-xs" /></td>
                      <td className="px-2 py-2"><input name="G" type="number" min="1" max="10" value={editForm.G} onChange={handleEditChange} className="border rounded-lg px-2 py-1 w-14 text-xs" /></td>
                      <td className="px-2 py-2"><input name="D" type="number" min="1" max="10" value={editForm.D} onChange={handleEditChange} className="border rounded-lg px-2 py-1 w-14 text-xs" /></td>
                      <td className="px-2 py-2 text-center font-bold text-blue-600">
                        {Number(editForm.F) * Number(editForm.G) * Number(editForm.D)}
                      </td>
                      <td className="px-2 py-2"><input name="action" value={editForm.action} onChange={handleEditChange} className="border rounded-lg px-2 py-1 w-full text-xs" /></td>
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
                      <td className="px-3 py-3 font-semibold text-gray-800">{c.nom}</td>
                      <td className="px-3 py-3 text-gray-500">{c.fonction}</td>
                      <td className="px-3 py-3 text-gray-500">{c.modeDefaillance}</td>
                      <td className="px-3 py-3 text-gray-500">{c.effet}</td>
                      <td className="px-3 py-3 text-center font-medium">{c.F}</td>
                      <td className="px-3 py-3 text-center font-medium">{c.G}</td>
                      <td className="px-3 py-3 text-center font-medium">{c.D}</td>
                      <td className="px-3 py-3 text-center">
                        <span className={`px-3 py-1 rounded-full font-bold text-sm ${bg} ${text}`}>{c.criticite}</span>
                      </td>
                      <td className="px-3 py-3 text-gray-500 max-w-xs">{c.action}</td>
                      <td className="px-3 py-3">
                        <div className="flex gap-2">
                          <button onClick={() => commencerEdition(c)}
                            className="text-blue-400 hover:text-blue-600 transition text-sm">✏️</button>
                          <button onClick={() => onSupprimer(c.id)}
                            className="text-red-300 hover:text-red-600 transition text-sm">✕</button>
                        </div>
                      </td>
                    </>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}