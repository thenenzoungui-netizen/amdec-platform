export const niveauxCriticite = [
  { label: "Critique", min: 80, max: 1000, couleur: "#ef4444" },
  { label: "Significatif", min: 40, max: 79, couleur: "#f97316" },
  { label: "Acceptable", min: 0, max: 39, couleur: "#22c55e" },
];

export const getCouleurCriticite = (c) => {
  if (c >= 80) return { bg: "bg-red-100", text: "text-red-700", hex: "#ef4444" };
  if (c >= 40) return { bg: "bg-orange-100", text: "text-orange-700", hex: "#f97316" };
  return { bg: "bg-green-100", text: "text-green-700", hex: "#22c55e" };
};

export const composantVide = {
  nom: "",
  fonction: "",
  modeDefaillance: "",
  effet: "",
  action: "",
  F: 1,
  G: 1,
  D: 1,
};