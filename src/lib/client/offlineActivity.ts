import { ActivitySchemaType } from "../zod/activitySchema";

const LS_NAME = "offline-activities";

export type OfflineActivitySchemaType = ActivitySchemaType & {
  index: number;
  currentDate: Date;
};

export const OfflineActivityManager = {
  __activities: [] as OfflineActivitySchemaType[],

  add(i: OfflineActivitySchemaType) {
    this.__activities = [...this.__activities, i];
    this.saveLS();
    return this.__activities;
  },

  saveLS() {
    localStorage.setItem(LS_NAME, JSON.stringify(this.__activities));
  },

  getLS() {
    const acts = localStorage.getItem(LS_NAME);
    if (acts != null) {
      this.__activities = JSON.parse(acts);
    }

    return this.__activities;
  },

  getLastIndex() {
    const ls = this.getLS();
    return ls[ls.length - 1]?.index ?? 0;
  },

  del(index: number) {
    this.getLS();
    this.__activities = this.__activities.filter((i) => i.index != index);
    this.saveLS();
    return this.__activities;
  },
};
