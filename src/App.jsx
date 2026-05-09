import { useState, useEffect } from "react";
import Accueil from "./components/Accueil";
import Header from "./components/Header";
import FormulaireAMDEC from "./components/FormulaireAMDEC";
import TableauAMDEC from "./components/TableauAMDEC";
import Matrice from "./components/Matrice";
import Dashboard from "./components/Dashboard";
import Pannes from "./components/Pannes";
import Maintenance from "./components/Maintenance";

const chargerProjets = () => {
  try { return JSON.parse(localStorage.getItem("amdec_projets")) || []; }
  catch { return []; }
};

export default function App() {
  const [projets, setProjets] = useState(chargerProjets);
  const [projetActifId, setProjetActifId] = useState(null);
  const [onglet, setOnglet] = useState("formulaire");

  useEffect(() => {
    localStorage.setItem("amdec_projets", JSON.stringify(projets));
  }, [projets]);

  const projetActif = projets.find(p => p.id === projetActifId);

  const creerProjet = (nom) => {
    const nouveau = {
      id: Date.now(),
      nom,
      composants: [],
      pannes: [],
      dateCreation: new Date().toISOString(),
      dateModif: new Date().toISOString(),
    };
    setProjets([...projets, nouveau]);
    setProjetActifId(nouveau.id);
    setOnglet("formulaire");
  };

  const ouvrirProjet = (id) => {
    setProjetActifId(id);
    setOnglet("formulaire");
  };

  const supprimerProjet = (id) => {
    if (!window.confirm("Supprimer ce projet définitivement ?")) return;
    setProjets(projets.filter(p => p.id !== id));
  };

  const mettreAJourProjet = (champ, valeur) => {
    setProjets(projets.map(p =>
      p.id === projetActifId
        ? { ...p, [champ]: valeur, dateModif: new Date().toISOString() }
        : p
    ));
  };

  const ajouterComposant = (composant) => {
    mettreAJourProjet("composants", [...projetActif.composants, composant]);
    setOnglet("tableau");
  };

  const supprimerComposant = (id) => {
    mettreAJourProjet("composants", projetActif.composants.filter(c => c.id !== id));
  };

  const modifierComposant = (composantModifie) => {
    mettreAJourProjet("composants", projetActif.composants.map(c =>
      c.id === composantModifie.id ? composantModifie : c
    ));
  };

  const ajouterPanne = (panne) => {
    mettreAJourProjet("pannes", [...(projetActif.pannes || []), panne]);
  };

  const supprimerPanne = (id) => {
    mettreAJourProjet("pannes", projetActif.pannes.filter(p => p.id !== id));
  };

  const modifierPanne = (panneModifiee) => {
    mettreAJourProjet("pannes", projetActif.pannes.map(p =>
      p.id === panneModifiee.id ? panneModifiee : p
    ));
  };

  if (!projetActifId) {
    return (
      <Accueil
        projets={projets}
        onCreer={creerProjet}
        onOuvrir={ouvrirProjet}
        onSupprimer={supprimerProjet}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <Header
        projetNom={projetActif.nom}
        setProjetNom={(nom) => mettreAJourProjet("nom", nom)}
        onglet={onglet}
        setOnglet={setOnglet}
        onRetour={() => setProjetActifId(null)}
      />
      <div className="max-w-7xl mx-auto px-6 py-6">
        {onglet === "formulaire" && <FormulaireAMDEC onAjouter={ajouterComposant} />}
        {onglet === "tableau" && (
          <TableauAMDEC
            composants={projetActif.composants}
            onSupprimer={supprimerComposant}
            onModifier={modifierComposant}
            projetNom={projetActif.nom}
          />
        )}
        {onglet === "matrice" && <Matrice composants={projetActif.composants} />}
        {onglet === "dashboard" && <Dashboard composants={projetActif.composants} />}
        {onglet === "pannes" && (
          <Pannes
            pannes={projetActif.pannes || []}
            composants={projetActif.composants}
            onAjouter={ajouterPanne}
            onSupprimer={supprimerPanne}
            onModifier={modifierPanne}
          />
        )}
        {onglet === "maintenance" && (
          <Maintenance
            composants={projetActif.composants}
            pannes={projetActif.pannes || []}
            projetNom={projetActif.nom}
          />
        )}
      </div>
    </div>
  );
}