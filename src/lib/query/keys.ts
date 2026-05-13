export const qKeys = {
  activities: (currentDate: Date) => ["activities", currentDate],
  offlineActs: ["activities", "offline"],
  timeLogs: (currentDate: Date) => ["time-logs", currentDate],
  userDate: (currentDate: Date, userId: number | "null") => [
    "user-data",
    currentDate,
    userId,
  ],
  requests: {
    ROOT: ["requests"],
    client: (currentDate: Date) => ["requests", currentDate],
    admin: (currentDate: Date) => ["requests", currentDate, "admin"],
  },
  usersList: ["users-list"],

  tasks: (currentDate: Date) => ["tasks", currentDate],
  userTasks: (currentDate: Date) => ["tasks", "user", currentDate],
  notifs: {
    ROOT: ["notifs"],
    notifsByDate: (currentDate: Date) => ["notifs", currentDate],
  },
};
