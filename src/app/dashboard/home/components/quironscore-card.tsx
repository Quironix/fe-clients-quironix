"use client";
import React from "react";
import { IconInfoCircle } from "@tabler/icons-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useProfileContext } from "@/context/ProfileContext";
import { useQuironscore } from "../hooks/useDashboardAggregates";
import { buildQuironscoreView, scoreTone, ScoreTone } from "../utils/quironscore-view";
import { QuironAiButton } from "./ai/quiron-buttons";
import { DashCard, DashCardHeader, TONE_COLOR, track } from "./dash-card";

const toneColor = (v: number | null) => TONE_COLOR[scoreTone(v)];

const STATUS_PILL: Record<ScoreTone, string> = {
  good: "bg-good-bg text-good-fg",
  warn: "bg-warn-bg text-warn-fg",
  bad: "bg-bad-bg text-bad-fg",
  none: "bg-gray-100 text-gray-500",
};

const formatDay = (date: string) =>
  new Date(`${date}T12:00:00`).toLocaleDateString("es-CL", { day: "numeric", month: "short" });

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
    <DashCard className="flex flex-col">
      <DashCardHeader title="Quironscore">
        <Tooltip>
          <TooltipTrigger asChild>
            <button type="button" aria-label="Cómo se calcula" className="grid size-6 place-items-center text-gray-400 hover:text-gray-600">
              <IconInfoCircle size={16} />
            </button>
          </TooltipTrigger>
          <TooltipContent className="max-w-[240px]">
            Combina Caja (45%), Atraso (25%), Gestión (15%) y Credibilidad (15%). Está en calibración.
          </TooltipContent>
        </Tooltip>
        <QuironAiButton topic="quironscore" label="Analizar" variant="ghost" size="sm" className="ml-auto" />
      </DashCardHeader>
      <div className="flex flex-1 flex-col justify-center gap-5 px-5 pt-4 pb-5">
        <div className="flex items-center gap-4">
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
                  {view.score?.toLocaleString("es-CL") ?? "—"}
                </b>
                <i className="block text-center text-[10px] font-extrabold not-italic tracking-[0.06em] text-gray-400">
                  DE 100
                </i>
              </div>
            </div>
          </div>
          <div className="flex min-w-0 flex-col gap-1.5">
            <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
              <span className={`rounded-full px-2.5 py-1 text-[11.5px] font-extrabold ${STATUS_PILL[view.tone]}`}>
                {isLoading ? "Cargando…" : view.status}
              </span>
              {data?.calculationDate && (
                <span className="text-[11px] font-semibold text-gray-400">· al {formatDay(data.calculationDate)}</span>
              )}
            </div>
            {view.advice && <p className="text-[12.5px] leading-snug text-gray-600">{view.advice}</p>}
          </div>
        </div>
        <div className="flex flex-col gap-3">
          {view.components.map((c) =>
            c.value === null ? (
              <div className="flex items-center justify-between" key={c.label}>
                <span className="text-[13px] font-bold text-gray-400">{c.label}</span>
                <span className="text-xs font-semibold text-gray-400">Aún sin datos</span>
              </div>
            ) : (
              <div className="grid grid-cols-[1fr_96px_28px] items-center gap-2.5" key={c.label}>
                <span className="text-[13px] font-bold text-gray-600">{c.label}</span>
                <span className={`${track} h-1.5`}>
                  <span className="block h-full rounded-full" style={{ width: `${c.value}%`, background: toneColor(c.value) }} />
                </span>
                <span className="text-right text-[13px] font-extrabold" style={{ color: toneColor(c.value) }}>
                  {c.value}
                </span>
              </div>
            ),
          )}
        </div>
      </div>
    </DashCard>
  );
};
