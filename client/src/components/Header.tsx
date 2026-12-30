import { useState } from "react";
import { FolderOpen, Plus, Search } from "lucide-react";
import { ImportDialog } from "./ImportDialog";

interface HeaderProps {
  onImportClick: () => void;
  onSearchChange: (query: string) => void;
  searchQuery: string;
}

export function Header({ onImportClick, onSearchChange, searchQuery }: HeaderProps) {
  const [importOpen, setImportOpen] = useState(false);

  return (
    <header className="topbar">
      <div className="brand">
        <FolderOpen className="w-6 h-6 text-[#8cb9a5]" />
        <span className="font-display text-xl font-bold tracking-tight">Notoir</span>
      </div>
      <div className="actions">
        <div className="search-box">
          <Search size={16} className="mr-2" />
          <input
            type="text"
            placeholder="Buscar notas..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="search-input"
          />
        </div>
        <button
          className="import-button"
          onClick={() => {
            setImportOpen(true);
            onImportClick();
          }}
        >
          <FolderOpen size={17} /> Importar notas
        </button>
      </div>
      <ImportDialog open={importOpen} onClose={() => setImportOpen(false)} />
    </header>
  );
}
