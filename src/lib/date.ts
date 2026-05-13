import { n2dig } from "./number";

export function combineDateAndTime(
  _datePart: Date | string,
  _timePart: Date | string
) {
  const datePart = new Date(_datePart),
    timePart = new Date(_timePart);

  return new Date(
    datePart.getFullYear(),
    datePart.getMonth(),
    datePart.getDate(),
    //
    timePart.getHours(),
    timePart.getMinutes(),
    timePart.getSeconds(),
    timePart.getMilliseconds()
  );
}

export function getStartEndDay(d: Date | string) {
  // Get start of day in JS
  const startOfDay = new Date(d);
  startOfDay.setHours(0, 0, 0, 0);

  // Get end of day in JS
  const endOfDay = new Date(startOfDay);
  endOfDay.setHours(23, 59, 59, 999);

  return { startOfDay, endOfDay };
}

export function getStartEndDayCondition(d: Date | string) {
  const { startOfDay, endOfDay } = getStartEndDay(d);

  return {
    gte: startOfDay,
    lte: endOfDay,
  };
}

export function date2HHmm(date: Date | string) {
  const d = new Date(date);
  return `${n2dig(d.getHours())}:${n2dig(d.getMinutes())}`;
}

export function minutes2HHmm(minutes: number) {
  return [Math.floor(minutes / 60), minutes % 60];
}

export function minutes2HHmmStr(minutes: number) {
  const [h, m] = minutes2HHmm(minutes);
  return `${n2dig(h)}:${n2dig(m)}`;
}

export function date2MinutesNum(_date: Date | string) {
  const date = new Date(_date),
    bH = date.getHours(),
    bM = date.getMinutes();

  return bH * 60 + bM;
}

export function getDateDiffInMinutes(start: Date | string, end: Date | string) {
  const endClone = new Date(new Date(end).getTime()),
    startClone = new Date(new Date(start).getTime());

  endClone.setSeconds(0, 0);
  startClone.setSeconds(0, 0);

  const diff = (endClone.getTime() - startClone.getTime()) / (1000 * 60);

  return diff;
}

export function has24HoursPassed(d: Date | string) {
  const date = new Date(d),
    currentTime = new Date().getTime(),
    givenTime = date.getTime(),
    differenceInHours = (currentTime - givenTime) / (1000 * 60 * 60);
  return differenceInHours >= 24;
}

export function minutesDiff2Date(minutesNum: number): Date {
  const d = new Date();
  const [h, m] = minutes2HHmm(minutesNum);

  d.setHours(h, m, 0, 0);

  return d;
}

export function formatDateToYYYYMMDD(_date: Date | number | string) {
  const date = new Date(_date);
  const year = date.getFullYear();
  const month = n2dig(date.getMonth() + 1);
  const day = n2dig(date.getDate());
  return `${year}-${month}-${day}`;
}

export function date2PerStr(_date: Date | number | string) {
  const date = new Date(_date);

  return date.toLocaleDateString("fa-IR");
}

export function uniteUTCDate(_date: Date | string) {
  const date = new Date(_date);

  date.setUTCFullYear(date.getFullYear(), date.getMonth(), date.getDate());

  return date;
}

export function dateEqual(_d1: Date | string, _d2: Date | string) {
  const d1 = new Date(_d1),
    d2 = new Date(_d2);

  return (
    d1.getDate() == d2.getDate() &&
    d1.getMonth() == d2.getMonth() &&
    d1.getFullYear() == d2.getFullYear()
  );
}
