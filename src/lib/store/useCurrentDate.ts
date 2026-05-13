import DateObject from "react-date-object";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";
import { create } from "zustand";

export type CurrentDateStore = {
  currentDate: DateObject;
  setCurrentDate: (d: DateObject) => void;
};

export const useCurrentDateStore = create<CurrentDateStore>((set) => ({
  currentDate: new DateObject({ locale: persian_fa, calendar: persian }),

  setCurrentDate: (newDate: DateObject) => set({ currentDate: newDate }),
}));
