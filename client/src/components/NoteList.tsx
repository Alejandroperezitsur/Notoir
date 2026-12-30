import { useNoteStore } from "@/store/noteStore";
import type { Note } from "@/types/note";
import { NoteItem } from "./NoteItem";

interface NoteListProps {
  notes: Note[];
  onSelect: (note: Note) => void;
}

export function NoteList({ notes, onSelect }: NoteListProps) {
  const { togglePin } = useNoteStore();

  const pinnedNotes = notes.filter((n) => n.isPinned);
  const unpinnedNotes = notes.filter((n) => !n.isPinned);

  return (
    <div className="note-list">
      {pinnedNotes.length > 0 && (
        <div className="notes-section">
          <h3 className="section-title">Fijadas</h3>
          <div className="notes-grid">
            {pinnedNotes.map((note) => (
              <NoteItem key={note.id} note={note} onSelect={onSelect} />
            ))}
          </div>
        </div>
      )}
      <div className="notes-section">
        <div className="section-title">Todas las notas</div>
        <div className="notes-grid">
          {unpinnedNotes.map((note) => (
            <NoteItem key={note.id} note={note} onSelect={onSelect} />
          ))}
        </div>
      </div>
    </div>
  );
}
