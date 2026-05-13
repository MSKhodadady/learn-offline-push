```ts
export type IdCreatedAt<T> = T & { id: number; createdAt: Date };

export class Manager<T extends object> {
  private _data: IdCreatedAt<T>[] = [];
  constructor(_data: T[]) {
    _data.forEach((i) => this.insert(i));
  }

  get data() {
    return this._data;
  }

  private getNewId() {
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

    return id;
  }

  delete(id: number) {
    this._data = this._data.filter((i) => i.id == id);
  }

  update(id: number, t: T | ((oldT: T) => T)) {
    this._data = this._data.map((i) =>
      i.id == id
        ? {
            ...(typeof t == "function" ? t(i) : t),
            createdAt: i.createdAt,
            id: id,
          }
        : i
    );
  }
}
```


add ability to save/restore data to json file.
- add filename parameter to constructor
