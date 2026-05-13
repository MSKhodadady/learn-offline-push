import {
  existsSync,
  mkdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from "fs";
import path from "path";

export type IdCreatedAt<T> = T & { id: number; createdAt: Date };

export class Manager<T extends object> {
  private _data: IdCreatedAt<T>[] = [];
  private filePath: string;

  public static getPath(filename: string) {
    const base = process.env.DB_FILES_DIR;
    if (base == undefined) {
      throw new Error("db-files dir not specified!");
    }

    let stat;
    try {
      stat = statSync(base);
    } catch (error: any) {
      if (error.code == "ENOENT") {
        mkdirSync(base, { recursive: true });
        stat = statSync(base);
      } else {
        throw error;
      }
    }

    if (stat.isFile()) {
      throw new Error("db-files dir is file!");
    }

    return path.join(base, filename);
  }

  constructor(filename: string, initialData: T[] = []) {
    this.filePath = filename;

    if (existsSync(filename)) {
      this.load();
    } else {
      initialData.forEach((i) => this.insert(i));
      this.save();
    }
  }

  get data() {
    this.load();
    return this._data;
  }

  private save() {
    writeFileSync(this.filePath, JSON.stringify(this._data, null, 2));
  }

  private load() {
    const raw = readFileSync(this.filePath, "utf8");
    const parsed = JSON.parse(raw);

    this._data = parsed.map((i: any) => ({
      ...i,
      createdAt: new Date(i.createdAt),
    }));
  }

  private getNewId() {
    if (this._data.length === 0) return 1;
    const lastId = Math.max(...this._data.map((i) => i.id));
    return lastId + 1;
  }

  insert(t: T) {
    const id = this.getNewId();

    this._data = [
      ...this._data,
      {
        ...t,
        id,
        createdAt: new Date(),
      },
    ];

    this.save();
    return id;
  }

  delete(id: number) {
    this._data = this._data.filter((i) => i.id !== id);
    this.save();
  }

  update(id: number, t: T | ((oldT: T) => T)) {
    this._data = this._data.map((i) =>
      i.id === id
        ? {
            ...(typeof t === "function" ? t(i) : t),
            id,
            createdAt: i.createdAt,
          }
        : i
    );

    this.save();
  }
}
