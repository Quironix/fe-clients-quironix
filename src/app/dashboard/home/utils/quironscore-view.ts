import { QuironscoreData } from "../types";

export type ScoreTone = "good" | "warn" | "bad" | "none";

export interface QuironscoreComponentView {
  label: string;
  weight: number;
  value: number | null;
}

export interface QuironscoreView {
  score: number | null;
  tone: ScoreTone;
  status: string;
  advice: string | null;
  components: QuironscoreComponentView[];
}

const STATUS: Record<ScoreTone, string> = {
  good: "Bien encaminado",
  warn: "Por mejorar",
  bad: "En riesgo",
  none: "Aún sin datos",
};

const ADVICE: Record<string, string> = {
  Caja: "cobrar lo que vence este mes",
  Atraso: "bajar el atraso de la cartera",
  Gestión: "cumplir el plan del día",
  Credibilidad: "que los deudores cumplan lo que prometen",
};

const ALL_GOOD_FROM = 85;

export const scoreTone = (value: number | null): ScoreTone =>
  value === null ? "none" : value < 34 ? "bad" : value < 67 ? "warn" : "good";

const round = (value: number | null, decimals: number) =>
  value === null ? null : Math.round(value * 10 ** decimals) / 10 ** decimals;

const buildAdvice = (components: QuironscoreComponentView[]) => {
  const present = components.filter((c) => c.value !== null);
  if (present.length === 0) return null;
  if (present.every((c) => c.value >= ALL_GOOD_FROM)) return "Todas las piezas van bien.";
  const best = present.reduce((a, b) =>
    b.weight * (100 - b.value) > a.weight * (100 - a.value) ? b : a,
  );
  return `Lo que más puede subir tu puntaje es ${ADVICE[best.label]}.`;
};

export function buildQuironscoreView(data: QuironscoreData | null): QuironscoreView {
  if (!data) {
    return { score: null, tone: "none", status: STATUS.none, advice: null, components: [] };
  }

  const components: QuironscoreComponentView[] = [
    { label: "Caja", weight: 45, value: round(data.cash.score, 0) },
    { label: "Atraso", weight: 25, value: round(data.rating.score, 0) },
    { label: "Gestión", weight: 15, value: round(data.go.score, 0) },
    { label: "Credibilidad", weight: 15, value: round(data.credibility.score, 0) },
  ];
  const score = round(data.quironscore, 1);
  const tone = scoreTone(score);

  return {
    score,
    tone,
    status: STATUS[tone],
    advice: score === null ? null : buildAdvice(components),
    components,
  };
}
