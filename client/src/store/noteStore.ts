import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { Note, CreateNoteInput } from "@/types/note";
import { db } from "@/lib/db";

export interface NoteStore {
  notes: Note[];
  isLoading: boolean;
  loadNotes: () => Promise<void>;
  addNote: (input: CreateNoteInput) => Promise<void>;
  updateNote: (id: string, input: Partial<CreateNoteInput>) => Promise<void>;
  deleteNote: (id: string) => Promise<void>;
  togglePin: (id: string) => Promise<void>;
  searchNotes: (query: string) => Note[];
}

export const useNoteStore = create<NoteStore>((set, get) => ({
  notes: [],
  isLoading: false,

  loadNotes: async () => {
    set({ isLoading: true });
    try {
      const notes = await db.notes.toArray();
      set({ notes, isLoading: false });
    } catch (error) {
      console.error("Error loading notes:", error);
      set({ isLoading: false });
    }
  },

  addNote: async (input) => {
    const now = Date.now();
    const note: Note = {
      id: crypto.randomUUID(),
      title: input.title.trim() || "Sin título",
      content: input.content.trim(),
      createdAt: now,
      updatedAt: now,
      isPinned: false,
    };
    await db.notes.add(note);
    set((state) => ({ notes: [...state.notes, note] }));
  },

  updateNote: async (id, input) => {
    const now = Date.now();
    await db.notes.update(id, {
      ...(input.title !== undefined && { title: input.title.trim() || "Sin título" }),
      ...(input.content !== undefined && { content: input.content.trim() }),
      updatedAt: now,
    });
    set((state) => ({
      notes: state.notes.map((n) =>
        n.id === id
          ? { ...n, title: input.title?.trim() || n.title, content: input.content?.trim() ?? n.content, updatedAt: now }
          : n
      ),
    }));
  },

  deleteNote: async (id) => {
    await db.notes.delete(id);
    set((state) => ({ notes: state.notes.filter((n) => n.id !== id) }));
  },

  togglePin: async (id) => {
    const note = get().notes.find((n) => n.id === id);
    if (!note) return;
    await db.notes.update(id, { isPinned: !note.isPinned });
    set((state) => ({
      notes: state.notes.map((n) =>
        n.id === id ? { ...n, isPinned: !note.isPinned } : n
      ),
    }));
  },

  searchNotes: (query) => {
    const { notes } = get();
    if (!query.trim()) return notes;
    const q = query.toLowerCase();
    return notes.filter(
      (n) => n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q)
    );
  },
}));
