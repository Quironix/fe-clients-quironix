"use client";
import React from "react";
import { useProfileContext } from "@/context/ProfileContext";
import { useQuironscore } from "../hooks/useDashboardAggregates";
import { buildQuironscoreView } from "../utils/quironscore-view";
import { QuironAiButton } from "./ai/quiron-buttons";
import { DashCard, DashCardHeader, pill, TONE_COLOR, track } from "./dash-card";

const toneColor = (v: number | null) =>
  TONE_COLOR[v === null ? "none" : v < 34 ? "bad" : v < 67 ? "warn" : "good"];

export const QuironscoreCard: React.FC = () => {
  const { session, profile } = useProfileContext();
  const { data, isLoading } = useQuironscore({
    accessToken: session?.token || "",
    clientId: profile?.client?.id || "",
    enabled: !!session?.token && !!profile?.client?.id,
  });

  const view = buildQuironscoreView(data ?? null);
  const circumference = 2 * Math.PI * 48;
  const offset = circumference - ((view.score ?? 0) / 100) * circumference;

  return (
    <DashCard>
      <DashCardHeader title="Quironscore">
        <span className={pill}>En calibración</span>
        <QuironAiButton topic="quironscore" variant="ghost" size="sm" className="ml-auto" />
      </DashCardHeader>
      <div className="flex items-center gap-4 px-5 pt-3.5 pb-1.5">
        <div className="relative size-[112px] flex-none">
          <svg viewBox="0 0 112 112">
            <circle cx="56" cy="56" r="48" fill="none" stroke="var(--color-gray-100)" strokeWidth="10" />
            {view.score !== null && (
              <circle
                cx="56"
                cy="56"
                r="48"
                fill="none"
                stroke={toneColor(view.score)}
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
                transform="rotate(-90 56 56)"
              />
            )}
          </svg>
          <div className="absolute inset-0 grid place-items-center">
            <div>
              <b className="block text-center text-[27px] font-black tracking-[-0.02em]">
                {view.score ?? "N/A"}
              </b>
              <i className="block text-center text-[10px] font-extrabold not-italic tracking-[0.06em] text-gray-400">
                DE 100
              </i>
            </div>
          </div>
        </div>
        <div>
          <span className="inline-block rounded-full bg-gray-100 px-2.5 py-1 text-[11.5px] font-extrabold text-gray-600">
            {isLoading ? "Cargando…" : view.headline}
          </span>
          {data?.calculationDate && (
            <div className="mt-1.5 text-[11px] font-semibold text-gray-400">
              Calculado al {data.calculationDate}
            </div>
          )}
          <div className="mt-1.5 text-[11px] font-semibold text-gray-400">
            Caja 45 · Rating 25 · Gestión 15 · Credibilidad 15
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-2 px-5 pt-2">
        {view.components.map((c) => (
          <div className="grid grid-cols-[1fr_90px_28px] items-center gap-2.5" key={c.label} title={c.detail}>
            <span className="text-xs font-bold text-gray-600">
              {c.label}
              <small className="block font-medium text-gray-400">{c.detail}</small>
            </span>
            <span className={`${track} h-1.5`}>
              <span
                className="block h-full rounded-full"
                style={{ width: `${c.value ?? 0}%`, background: toneColor(c.value) }}
              />
            </span>
            <span className="text-right text-xs font-extrabold" style={{ color: toneColor(c.value) }}>
              {c.value ?? "N/A"}
            </span>
          </div>
        ))}
      </div>
      <div className="px-5 pt-3 pb-[18px] text-[11px] font-semibold italic text-gray-400">
        Si falta una pieza, el total se calcula con las demás repartiendo su peso; con dos o más faltantes no hay total.
      </div>
    </DashCard>
  );
};
