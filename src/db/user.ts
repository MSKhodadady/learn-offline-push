import { Manager } from "./manager";

export type User = {
  username: string;
  fullName: string;
  isDisabled: boolean;
  password: string;
  isAdmin: boolean;
};

export const users = new Manager<User>(Manager.getPath("users.json"), [
  {
    username: "admin_user",
    fullName: "admin",
    isAdmin: true,
    isDisabled: false,
    // @Aa123456
    password:
      "$argon2id$v=19$m=65536,t=3,p=1$lzDXXT8zT2zUmKJyrFksig$clHlVxFZfM3+BC6m7/W58kvfjf6RgSySC4MR+WdKYTw",
  },
]);
