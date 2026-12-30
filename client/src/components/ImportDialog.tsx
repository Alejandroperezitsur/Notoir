import { useState } from "react";
import { FileText, X } from "lucide-react";
import { useNoteStore } from "@/store/noteStore";

interface ImportDialogProps {
  open: boolean;
  onClose: () => void;
}

export function ImportDialog({ open, onClose }: ImportDialogProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const { addNote } = useNoteStore();
  const [importing, setImporting] = useState(false);

  const handleImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.name.endsWith(".json")) {
      alert("Solo se permiten archivos .json");
      return;
    }
    setImporting(true);
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      const notes = Array.isArray(data) ? data : [data];
      for (const note of notes) {
        await addNote({
          title: note.title || "Nota importada",
          content: note.content || "",
        });
      }
      setImporting(false);
      onClose();
    } catch (err) {
      alert("Error al importar el archivo");
      setImporting(false);
    }
  };

  return (
    <div className="import-dialog-overlay">
      <div className="import-dialog">
        <header className="import-header">
          <h2>Importar notas</h2>
          <button className="close-btn" onClick={onClose} aria-label="Cerrar">
            <X size={20} />
          </button>
        </header>
        <div className="import-content">
          <div className="dropzone">
            <FileText size={32} className="upload-icon" />
            <p className="dropzone-text">Selecciona un archivo JSON</p>
            <p className="dropzone-hint">Formato JSON con array de notas</p>
            <button className="browse-btn" onClick={() => fileRef.current?.click()}>
              <FileText size={18} />
              Elegir archivo
            </button>
            <input ref={fileRef} type="file" accept=".json" className="hidden-input" onChange={handleImport} />
          </div>
        </div>
      </div>
    </div>
  );
}
