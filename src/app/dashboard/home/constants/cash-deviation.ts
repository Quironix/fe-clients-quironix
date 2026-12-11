export type HeroPeriod = "dia" | "semana" | "mes";

export const HERO_PERIOD_LABELS: Record<HeroPeriod, string> = {
  dia: "Día",
  semana: "Semana",
  mes: "Mes",
};

export const CASH_DEVIATION_SEGMENT_COLORS: Record<string, string> = {
  litigio: "var(--seg-litigio)",
  compromiso: "var(--seg-compromiso)",
  fase1: "var(--seg-fase1)",
  pago: "var(--seg-pago)",
  otras: "var(--seg-otras)",
};
