import { useEffect, useState } from "react";
import { Header } from "./components/Header";
import { NoteList } from "./components/NoteList";
import { NoteEditor } from "./components/NoteEditor";
import { useNoteStore } from "@/store/noteStore";
import type { Note } from "@/types/note";

export default function App() {
  const { notes, isLoading, loadNotes } = useNoteStore();
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);

  useEffect(() => {
    loadNotes();
  }, []);

  const handleNoteClick = (note: Note) => {
    setSelectedNote(note);
  };

  const handleNewNote = () => {
    setEditingNote(null);
    setEditorOpen(true);
  };

  const handleSave = (note: Note) => {
    setSelectedNote(note);
    setEditorOpen(false);
  };

  return (
    <div className="app">
      <Header onImportClick={handleNewNote} />
      <main className="workspace">
        <div className="toolbar">
          <button className="btn-new" onClick={handleNewNote}>
            <span className="btn-icon">+</span>
            Nueva nota
          </button>
        </div>
        <div className="notes-container">
          <NoteList notes={notes} onSelect={handleNoteClick} />
        </div>
      </main>
      {selectedNote && (
        <NoteEditor note={selectedNote} onClose={() => setSelectedNote(null)} />
      )}
      {editorOpen && (
        <NoteEditor note={editingNote} onClose={() => setEditorOpen(false)} />
      )}
    </div>
  );
}
