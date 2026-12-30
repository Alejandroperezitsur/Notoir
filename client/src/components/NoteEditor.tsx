import { useState } from "react";
import { X, Save, Trash2 } from "lucide-react";
import { useNoteStore } from "@/store/noteStore";
import type { Note } from "@/types/note";

interface NoteEditorProps {
  note: Note | null;
  onClose: () => void;
}

export function NoteEditor({ note, onClose }: NoteEditorProps) {
  const { addNote, updateNote, deleteNote } = useNoteStore();
  const [title, setTitle] = useState(note?.title || "");
  const [content, setContent] = useState(note?.content || "");
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    if (!title.trim()) return;
    setIsSaving(true);
    try {
      if (note) {
        await updateNote(note.id, { title, content });
      } else {
        await addNote({ title, content });
      }
      onClose();
    } catch (error) {
      console.error("Error saving note:", error);
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!note) return;
    if (confirm("¿Eliminar esta nota?")) {
      await deleteNote(note.id);
      onClose();
    }
  };

  return (
    <div className="note-editor-overlay">
      <div className="note-editor">
        <div className="editor-header">
          <button className="btn-cancel" onClick={onClose}>
            <X size={20} />
          </button>
          <h2 className="editor-title">{note ? "Editar nota" : "Nueva nota"}</h2>
          <button
            className="btn-save"
            onClick={handleSave}
            disabled={isSaving || !title.trim()}
          >
            {isSaving ? "Guardando..." : "Guardar"}
          </button>
        </div>
        <div className="editor-body">
          <input
            type="text"
            placeholder="Título"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="title-input"
            autoFocus
          />
          <textarea
            placeholder="Contenido de la nota..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="content-input"
          />
        </div>
        <div className="editor-footer">
          {note && (
            <button className="btn-delete" onClick={handleDelete}>
              <Trash2 size={20} />
              Eliminar
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
