export function toDateOnlyString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function isPastDate(date: Date, today: Date = new Date()): boolean {
  const startOfToday = new Date(today);
  startOfToday.setHours(0, 0, 0, 0);
  return date < startOfToday;
}

export function isWeekendDate(date: Date): boolean {
  const dayOfWeek = date.getDay();
  return dayOfWeek === 0 || dayOfWeek === 6;
}

export function isNextManagementDateDisabled(
  date: Date,
  params: {
    holidaySet: Set<string>;
    today?: Date;
  }
): boolean {
  if (isPastDate(date, params.today)) return true;
  if (isWeekendDate(date)) return true;
  if (params.holidaySet.has(toDateOnlyString(date))) return true;
  return false;
}
