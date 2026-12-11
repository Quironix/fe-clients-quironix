"use client";
import { Skeleton } from "@/components/ui/skeleton";
import { useProfileContext } from "@/context/ProfileContext";
import { useQuery } from "@tanstack/react-query";
import { Gauge } from "lucide-react";
import { useTranslations } from "next-intl";
import { DebtorKpis, getDebtorKpis } from "../services/debtor-kpis";

const LIGHT_CLASS: Record<string, string> = {
  VERDE: "bg-green-100 text-green-700",
  AMARILLO: "bg-yellow-100 text-yellow-700",
  ROJO: "bg-red-100 text-red-700",
};
const LIGHT_KEY: Record<string, "green" | "yellow" | "red"> = {
  VERDE: "green",
  AMARILLO: "yellow",
  ROJO: "red",
};

const Light = ({ value }: { value: string }) => {
  const t = useTranslations("debtorManagement.debtorKpis");
  return (
    <span
      className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${LIGHT_CLASS[value]}`}
    >
      {t(LIGHT_KEY[value])}
    </span>
  );
};

const Item = ({
  label,
  value,
  detail,
}: {
  label: string;
  value: React.ReactNode;
  detail: string;
}) => (
  <span className="flex items-center gap-1.5 min-w-0" title={detail}>
    <span className="text-gray-500">{label}</span>
    <span className="font-bold flex items-center gap-1.5">{value}</span>
  </span>
);

export const DebtorKpisCard = ({ debtorId }: { debtorId: string }) => {
  const t = useTranslations("debtorManagement.debtorKpis");
  const { session, profile } = useProfileContext();
  const clientId = profile?.client?.id || "";
  const token = session?.token || "";

  const { data, isLoading } = useQuery<DebtorKpis | null>({
    queryKey: ["debtor-kpis", clientId, debtorId],
    queryFn: () => getDebtorKpis(token, clientId, debtorId),
    enabled: !!token && !!clientId && !!debtorId,
    staleTime: 5 * 60 * 1000,
  });

  const frame = (children: React.ReactNode) => (
    <div className="bg-white rounded-md border border-gray-400 px-2 py-1.5 flex items-center gap-x-4 gap-y-1 flex-wrap text-xs">
      <Gauge className="size-4 text-blue-700 shrink-0" aria-hidden />
      {children}
    </div>
  );

  if (isLoading) return <Skeleton className="h-8 w-full" />;
  if (!data?.calculationDate)
    return frame(<span className="text-gray-500">{t("notCalculated")}</span>);

  const { credibility, rating } = data;
  const asOf = t("asOf", { date: data.calculationDate });

  const credibilityValue =
    credibility?.score != null ? (
      <>
        {Math.round(credibility.score)}
        {credibility.trafficLight && <Light value={credibility.trafficLight} />}
      </>
    ) : (
      <span className="font-normal text-gray-500">{t("noScore")}</span>
    );
  const credibilityDetail = [
    credibility?.score != null
      ? t("facts", {
          fulfilled: credibility.factsFulfilled,
          total: credibility.factsTotal,
        })
      : credibility?.sufficiency === "HISTORIA_INSUFICIENTE"
        ? t("insufficient", { total: credibility.factsTotal })
        : t("noFacts"),
    asOf,
  ].join(" · ");

  const ratingValue = rating ? (
    <>
      {t("days", { days: Math.round(rating.ratingDays * 10) / 10 })}
      <Light value={rating.color} />
    </>
  ) : (
    <span className="font-normal text-gray-500">{t("noRating")}</span>
  );
  const ratingDetail = [
    rating ? t("invoices", { count: rating.nPredictiveInvoices }) : null,
    rating?.cutStatus === "PROVISIONAL_C0" ? t("provisional") : null,
    asOf,
  ]
    .filter(Boolean)
    .join(" · ");

  return frame(
    <>
      <Item
        label={t("credibility")}
        value={credibilityValue}
        detail={credibilityDetail}
      />
      <Item label={t("rating")} value={ratingValue} detail={ratingDetail} />
    </>,
  );
};
