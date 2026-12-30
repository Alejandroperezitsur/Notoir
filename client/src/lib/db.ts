import Dexie, { type Table } from "dexie";
import type { Note } from "@/types/note";

export class NotoirDB extends Dexie {
  notes!: Table<Note, string>;

  constructor() {
    super("NotoirDB");
    this.version(1).stores({
      notes: "id, title, updatedAt, isPinned",
    });
  }
}

export const db = new NotoirDB();
