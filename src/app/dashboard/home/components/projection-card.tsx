import React from "react";
import { DsoProjectionData } from "../types";
import { CardMessage, loadingOrEmpty } from "./card-message";
import { cardBody, DashCard, DashCardHeader } from "./dash-card";

export interface ProjectionCardProps {
  data?: DsoProjectionData;
  isLoading?: boolean;
}

const colLabel = "text-[10.5px] font-extrabold uppercase tracking-[0.05em] text-gray-400";
const colNum = "mt-1 text-[30px] font-black tracking-[-0.02em]";

export const ProjectionCard: React.FC<ProjectionCardProps> = ({
  data,
  isLoading,
}) => {
  if (!data) {
    return (
      <DashCard>
        <DashCardHeader title="Proyección — si se resuelven los litigios" />
        <CardMessage>{loadingOrEmpty(isLoading)}</CardMessage>
      </DashCard>
    );
  }

  return (
    <DashCard>
      <DashCardHeader
        title="Proyección — si se resuelven los litigios"
        sub="Escenario proyectado"
      />
      <div className={cardBody}>
        <div className="flex flex-wrap items-stretch gap-4">
          <div className="min-w-[120px] flex-1">
            <div className={colLabel}>DSO Actual</div>
            <div className={`${colNum} text-bad-fg`}>{data.currentDso} días</div>
          </div>
          <div className="grid place-items-center">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              strokeWidth={2.4}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-[26px] text-good"
            >
              <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" />
            </svg>
          </div>
          <div className="min-w-[120px] flex-1">
            <div className={colLabel}>DSO Sin Litigios</div>
            <div className={`${colNum} text-good-fg`}>{data.projectedDso} días</div>
          </div>
          <div className="min-w-[120px] flex-1">
            <div className={colLabel}>Meta</div>
            <div className={`${colNum} text-gray-400`}>{data.targetDso} días</div>
          </div>
        </div>
        <div className="mt-3.5 rounded-lg border border-good/25 bg-good-bg px-3.5 py-[11px] text-[12.5px] font-semibold text-green-800">
          {data.note}
        </div>
      </div>
    </DashCard>
  );
};
