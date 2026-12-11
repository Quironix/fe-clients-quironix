import { describe, expect, it } from "vitest";
import { QuironscoreData } from "../types";
import { buildQuironscoreView } from "../utils/quironscore-view";

const DATA: QuironscoreData = {
  calculationDate: "2026-09-26",
  quironscore: null,
  status: "INSUFFICIENT_INFORMATION",
  naCauses: ["GO: sin plan operativo entregado a ejecutores"],
  classificationStatus: "EN_CALIBRACION",
  cash: { score: 77.64, raw: 77.64, pctMonthDue: 62.3 },
  rating: {
    score: 44.71,
    simpleAverage: 63.9,
    coverageBalance: 0.94,
    cutStatus: "PROVISIONAL_C0",
  },
  go: { score: null, planned: 0, compliant: 0 },
  credibility: { score: 71, coverage: 0.94, n: 47, universeN: 50 },
};

const withScore = (quironscore: number, patch: Partial<QuironscoreData> = {}) =>
  buildQuironscoreView({ ...DATA, quironscore, status: "PARTIAL", ...patch });

describe("buildQuironscoreView", () => {
  it("sin total muestra las piezas presentes, sin estado ni consejo", () => {
    const view = buildQuironscoreView(DATA);
    expect(view.score).toBeNull();
    expect(view.status).toBe("Aún sin datos");
    expect(view.advice).toBeNull();
    expect(view.components.map((c) => [c.label, c.value])).toEqual([
      ["Caja", 78],
      ["Atraso", 45],
      ["Gestión", null],
      ["Credibilidad", 71],
    ]);
  });

  it("el estado sigue los mismos cortes que el color (34 / 67)", () => {
    expect(withScore(67).status).toBe("Bien encaminado");
    expect(withScore(66.9).status).toBe("Por mejorar");
    expect(withScore(34).status).toBe("Por mejorar");
    expect(withScore(33.9).status).toBe("En riesgo");
    expect(withScore(72.35).score).toBe(72.4);
  });

  it("recomienda la pieza que más puntos puede sumar, ignorando las que faltan", () => {
    const view = withScore(67.5, {
      cash: { score: 63, raw: 63, pctMonthDue: 19 },
      rating: { ...DATA.rating, score: 82.7 },
      credibility: { ...DATA.credibility, score: 55.7 },
    });
    expect(view.advice).toBe("Lo que más puede subir tu puntaje es cobrar lo que vence este mes.");
  });

  it("un peso chico con valor muy bajo puede ganarle a uno grande", () => {
    const view = withScore(80, {
      cash: { score: 90, raw: 90, pctMonthDue: 50 },
      rating: { ...DATA.rating, score: 90 },
      credibility: { ...DATA.credibility, score: 20 },
    });
    expect(view.advice).toBe(
      "Lo que más puede subir tu puntaje es que los deudores cumplan lo que prometen.",
    );
  });

  it("si todas las piezas van sobre 85 no inventa un problema", () => {
    const view = withScore(92, {
      cash: { score: 90, raw: 90, pctMonthDue: 50 },
      rating: { ...DATA.rating, score: 95 },
      go: { score: 88, planned: 10, compliant: 9 },
      credibility: { ...DATA.credibility, score: 85 },
    });
    expect(view.advice).toBe("Todas las piezas van bien.");
  });

  it("sin cálculo no inventa nada", () => {
    expect(buildQuironscoreView(null)).toEqual({
      score: null,
      tone: "none",
      status: "Aún sin datos",
      advice: null,
      components: [],
    });
  });
});
