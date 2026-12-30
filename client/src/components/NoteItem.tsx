import { useState } from "react";
import { ChevronRight, Clock, Pin } from "lucide-react";
import { useNoteStore } from "@/store/noteStore";
import type { Note } from "@/types/note";

interface NoteItemProps {
  note: Note;
  onSelect: (note: Note) => void;
}

export function NoteItem({ note, onSelect }: NoteItemProps) {
  const [isPinned, setIsPinned] = useState(note.isPinned);
  const { togglePin, deleteNote } = useNoteStore();

  const handleTogglePin = async () => {
    await togglePin(note.id);
    setIsPinned(note.isPinned);
  };

  return (
    <div className="note-card" onClick={() => onSelect(note)}>
      <div className="note-header">
        <h3 className="note-title">{note.title}</h3>
        <div className="note-meta">
          <span className="note-date">{new Date(note.updatedAt).toLocaleDateString("es-ES", { day: "numeric", month: "short" })}</span>
          {note.isPinned && (
            <span className="note-pinned">
              <Pin className="w-4 h-4" /> Fijada
            </span>
          )}
        </div>
      </div>
      <div className="note-content">
        {note.content || "<sin contenido>"}
      </div>
      <div className="note-actions">
        <button
          className="pin-btn"
          onClick={(e) => {
            e.stopPropagation();
            handleTogglePin();
          }}
          aria-label={isPinned ? "Desfijar nota" : "Fijar nota"}
        >
          <Pin className={`w-4 h-4 ${isPinned ? "text-yellow-400" : "text-gray-400"}`} />
        </button>
        <button
          className="delete-btn"
          onClick={(e) => {
            e.stopPropagation();
            if (confirm("¿Eliminar esta nota?")) {
              deleteNote(note.id);
            }
          }}
          aria-label="Eliminar nota"
        >
          <span className="text-xs font-bold">×</span>
        </button>
      </div>
    </div>
  );
}
