import { useState } from "react";

export default function Accueil({ projets, onOuvrir, onCreer, onSupprimer }) {
  const [nouveauNom, setNouveauNom] = useState("");
  const [erreur, setErreur] = useState("");

  const creer = () => {
    if (!nouveauNom.trim()) { setErreur("Le nom du projet est obligatoire."); return; }
    if (projets.find(p => p.nom === nouveauNom.trim())) { setErreur("Un projet avec ce nom existe déjà."); return; }
    setErreur("");
    onCreer(nouveauNom.trim());
    setNouveauNom("");
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-blue-700 text-white px-6 py-6 shadow-lg">
        <div className="max-w-5xl mx-auto">
          <h1 className="text-3xl font-bold">🏭 Plateforme AMDEC</h1>
          <p className="text-blue-200 text-sm mt-1">Gestion de la maintenance industrielle</p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8">

        {/* Créer un projet */}
        <div className="bg-white rounded-2xl shadow-md p-6 mb-8">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">➕ Nouveau projet</h2>
          {erreur && <div className="bg-red-50 text-red-600 text-sm px-4 py-2 rounded-lg mb-3">{erreur}</div>}
          <div className="flex gap-3">
            <input
              value={nouveauNom}
              onChange={(e) => setNouveauNom(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && creer()}
              placeholder="Nom du projet (ex: Broyeur - Société Simon)"
              className="flex-1 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
            <button onClick={creer}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-semibold transition shadow">
              Créer ✓
            </button>
          </div>
        </div>

        {/* Liste des projets */}
        <h2 className="text-lg font-semibold text-gray-700 mb-4">
          📁 Mes projets ({projets.length})
        </h2>

        {projets.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-md p-12 text-center text-gray-400">
            <div className="text-6xl mb-4">📂</div>
            <p className="text-lg">Aucun projet pour l'instant</p>
            <p className="text-sm mt-1">Créez votre premier projet ci-dessus</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {projets.map((projet) => {
              const critique = projet.composants.filter(c => c.criticite >= 80).length;
              const total = projet.composants.length;
              const date = new Date(projet.dateModif).toLocaleDateString("fr-FR");

              return (
                <div key={projet.id}
                  className="bg-white rounded-2xl shadow-md p-5 hover:shadow-lg transition cursor-pointer border-2 border-transparent hover:border-blue-200"
                  onClick={() => onOuvrir(projet.id)}>
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="font-bold text-gray-800 text-lg">{projet.nom}</h3>
                      <p className="text-xs text-gray-400 mt-1">Modifié le {date}</p>
                    </div>
                    <button
                      onClick={(e) => { e.stopPropagation(); onSupprimer(projet.id); }}
                      className="text-gray-300 hover:text-red-500 transition text-xl ml-2">✕</button>
                  </div>

                  <div className="flex gap-3 mt-4">
                    <div className="bg-blue-50 rounded-xl px-3 py-2 text-center flex-1">
                      <p className="text-2xl font-bold text-blue-600">{total}</p>
                      <p className="text-xs text-gray-500">Composants</p>
                    </div>
                    <div className="bg-red-50 rounded-xl px-3 py-2 text-center flex-1">
                      <p className="text-2xl font-bold text-red-500">{critique}</p>
                      <p className="text-xs text-gray-500">Critiques</p>
                    </div>
                    <div className="bg-green-50 rounded-xl px-3 py-2 text-center flex-1">
                      <p className="text-2xl font-bold text-green-500">{total - critique}</p>
                      <p className="text-xs text-gray-500">Acceptables</p>
                    </div>
                  </div>

                  <div className="mt-4">
                    <button className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-xl text-sm font-semibold transition">
                      Ouvrir →
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}