export interface Note {
  id: string;
  title: string;
  content: string;
  createdAt: number;
  updatedAt: number;
  isPinned: boolean;
}

export interface CreateNoteInput {
  title: string;
  content: string;
}
