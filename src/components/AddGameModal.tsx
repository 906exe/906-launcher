import { useCallback, useEffect, useState } from "react";
import { open } from "@tauri-apps/plugin-dialog";
import {
  Check,
  FolderOpen,
  Gamepad2,
  ImagePlus,
  Loader2,
  Plus,
  RotateCw,
  Search,
  X,
} from "lucide-react";
import { api, type FoundGame } from "../lib/tauri";
import { useI18n } from "../lib/i18n";

interface AddGameModalProps {
  onClose: () => void;
  onAdd: (
    name: string,
    exePath: string,
    heroUrl?: string,
    coverUrl?: string
  ) => Promise<void>;
}

/**
 * One place to add a game: pick the .exe (the name fills itself), or pick one
 * of the games 906 already found on this PC. No Settings detour.
 */
export function AddGameModal({ onClose, onAdd }: AddGameModalProps) {
  const { pick } = useI18n();
  const [exePath, setExePath] = useState("");
  const [name, setName] = useState("");
  const [coverUrl, setCoverUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [found, setFound] = useState<FoundGame[] | null>(null);
  const [scanning, setScanning] = useState(false);
  const [addingPath, setAddingPath] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const loadFound = useCallback(async (rescan: boolean) => {
    setScanning(rescan);
    try {
      setFound(await api.getPcGames(rescan));
    } catch {
      setFound([]);
    } finally {
      setScanning(false);
    }
  }, []);

  useEffect(() => {
    void loadFound(false);
  }, [loadFound]);

  const browseExe = async () => {
    const selected = await open({
      multiple: false,
      title: pick(
        "Choisir le jeu (.exe)",
        "Choose the game (.exe)",
        "Elegir el juego (.exe)",
        "Spiel auswählen (.exe)",
        "Wybierz grę (.exe)"
      ),
      filters: [
        {
          name: pick(
            "Jeu (.exe)",
            "Game (.exe)",
            "Juego (.exe)",
            "Spiel (.exe)",
            "Gra (.exe)"
          ),
          extensions: ["exe"],
        },
      ],
    });
    if (typeof selected !== "string" || !selected) return;
    setExePath(selected);
    setError(null);
    if (!name.trim()) {
      const base = selected.split(/[/\\]/).pop() ?? "";
      setName(base.replace(/\.exe$/i, ""));
    }
  };

  const browseCover = async () => {
    const selected = await open({
      multiple: false,
      title: pick(
        "Choisir une image (optionnel)",
        "Choose an image (optional)",
        "Elegir una imagen (opcional)",
        "Bild auswählen (optional)",
        "Wybierz obraz (opcjonalnie)"
      ),
      filters: [{ name: "Images", extensions: ["png", "jpg", "jpeg", "webp"] }],
    });
    if (typeof selected === "string" && selected) setCoverUrl(selected);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!exePath.trim() || !name.trim()) {
      setError(
        pick(
          "Choisis d'abord le fichier .exe du jeu.",
          "Pick the game's .exe file first.",
          "Elige primero el archivo .exe del juego.",
          "Wähle zuerst die .exe-Datei des Spiels.",
          "Najpierw wybierz plik .exe gry."
        )
      );
      return;
    }
    setSubmitting(true);
    try {
      await onAdd(name.trim(), exePath.trim(), undefined, coverUrl.trim() || undefined);
      onClose();
    } catch (err) {
      setError(String(err));
    } finally {
      setSubmitting(false);
    }
  };

  const addFound = async (g: FoundGame) => {
    setAddingPath(g.exe_path);
    setError(null);
    try {
      await onAdd(g.name, g.exe_path);
      setFound((prev) => prev?.filter((x) => x.exe_path !== g.exe_path) ?? null);
    } catch (err) {
      setError(String(err));
    } finally {
      setAddingPath(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/75 backdrop-blur-sm p-5"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={pick("Ajouter un jeu", "Add a game", "Añadir un juego", "Spiel hinzufügen", "Dodaj grę")}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[86vh] overflow-y-auto no-scrollbar rounded-3xl bg-zinc-950 ring-1 ring-white/10 shadow-[0_30px_90px_rgba(0,0,0,0.85)] p-6 flex flex-col gap-5"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-white">
              {pick("Ajouter un jeu", "Add a game", "Añadir un juego", "Spiel hinzufügen", "Dodaj grę")}
            </h2>
            <p className="mt-1 text-xs text-white/50 leading-relaxed">
              {pick(
                "Choisis le fichier .exe du jeu — le nom se remplit tout seul. Le jeu apparaît ensuite dans ta bibliothèque.",
                "Pick the game's .exe file — the name fills itself in. The game then shows up in your library.",
                "Elige el archivo .exe del juego — el nombre se rellena solo. El juego aparecerá en tu biblioteca.",
                "Wähle die .exe-Datei des Spiels — der Name wird automatisch gesetzt. Das Spiel erscheint danach in deiner Bibliothek.",
                "Wybierz plik .exe gry — nazwa wypełni się sama. Gra pojawi się w bibliotece."
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={pick("Fermer", "Close", "Cerrar", "Schließen", "Zamknij")}
            className="w-9 h-9 rounded-full bg-white/[0.06] hover:bg-white/[0.12] flex items-center justify-center text-white/60 hover:text-white transition shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={submit} className="flex flex-col gap-3">
          <button
            type="button"
            onClick={() => void browseExe()}
            className="w-full flex items-center gap-3 rounded-2xl bg-white/[0.05] hover:bg-white/[0.09] ring-1 ring-white/10 px-4 py-4 text-left transition"
          >
            <span className="w-10 h-10 rounded-xl bg-white/[0.08] flex items-center justify-center shrink-0">
              {exePath ? (
                <Check className="w-5 h-5 text-emerald-400" />
              ) : (
                <FolderOpen className="w-5 h-5 text-white/75" />
              )}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold text-white">
                {exePath
                  ? pick("Jeu sélectionné", "Game selected", "Juego seleccionado", "Spiel ausgewählt", "Gra wybrana")
                  : pick("Choisir le jeu (.exe)", "Choose the game (.exe)", "Elegir el juego (.exe)", "Spiel auswählen (.exe)", "Wybierz grę (.exe)")}
              </span>
              <span className="block text-xs text-white/45 truncate mt-0.5">
                {exePath || pick("Clique ici pour parcourir tes fichiers", "Click here to browse your files", "Haz clic para buscar en tus archivos", "Klicke hier, um deine Dateien zu durchsuchen", "Kliknij, aby przeglądać pliki")}
              </span>
            </span>
          </button>

          {exePath && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-white/40">
                  {pick("Nom affiché", "Display name", "Nombre visible", "Anzeigename", "Wyświetlana nazwa")}
                </span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={pick("Nom du jeu", "Game name", "Nombre del juego", "Spielname", "Nazwa gry")}
                  className="px-3.5 py-2.5 rounded-xl bg-white/[0.06] text-sm text-white placeholder:text-white/30 focus:outline-none focus:bg-white/[0.1]"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-white/40">
                  {pick("Image de couverture (optionnel)", "Cover image (optional)", "Imagen de portada (opcional)", "Cover-Bild (optional)", "Obraz okładki (opcjonalnie)")}
                </span>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={coverUrl}
                    onChange={(e) => setCoverUrl(e.target.value)}
                    placeholder={pick("URL ou fichier image", "URL or image file", "URL o archivo de imagen", "URL oder Bilddatei", "URL lub plik obrazu")}
                    className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl bg-white/[0.06] text-sm text-white placeholder:text-white/30 focus:outline-none focus:bg-white/[0.1]"
                  />
                  <button
                    type="button"
                    onClick={() => void browseCover()}
                    title={pick("Parcourir", "Browse", "Examinar", "Durchsuchen", "Przeglądaj")}
                    className="px-3 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] text-white shrink-0 transition"
                  >
                    <ImagePlus className="w-4 h-4" />
                  </button>
                </div>
              </label>
            </div>
          )}

          {error && <p className="text-xs text-amber-300">{error}</p>}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting || !exePath || !name.trim()}
              className="inline-flex items-center gap-2 px-6 h-10 rounded-full bg-white text-zinc-950 text-sm font-semibold hover:bg-zinc-200 transition disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Plus className="w-4 h-4" />
              )}
              <span>
                {submitting
                  ? pick("Ajout...", "Adding...", "Añadiendo...", "Hinzufügen...", "Dodawanie...")
                  : pick("Ajouter à la bibliothèque", "Add to library", "Añadir a la biblioteca", "Zur Bibliothek hinzufügen", "Dodaj do biblioteki")}
              </span>
            </button>
          </div>
        </form>

        <div className="border-t border-white/10 pt-5 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <Gamepad2 className="w-4 h-4 text-white/70" />
              {pick("Jeux trouvés sur ce PC", "Games found on this PC", "Juegos encontrados en este PC", "Auf diesem PC gefunden", "Gry znalezione na tym PC")}
            </div>
            <button
              type="button"
              disabled={scanning}
              onClick={() => void loadFound(true)}
              className="h-8 px-3.5 rounded-full bg-white/[0.08] hover:bg-white/[0.14] inline-flex items-center gap-1.5 text-xs font-semibold text-white disabled:opacity-50 transition"
            >
              <RotateCw className={`w-3.5 h-3.5 ${scanning ? "animate-spin" : ""}`} />
              {pick("Rescanner", "Rescan", "Volver a buscar", "Neu scannen", "Skanuj ponownie")}
            </button>
          </div>
          <p className="text-xs text-white/45 leading-relaxed">
            {pick(
              "906 repère les jeux installés hors des launchers (Steam, Epic…) grâce à leur moteur et leurs fichiers de données.",
              "906 spots games installed outside launchers (Steam, Epic…) from their engine and data files.",
              "906 detecta juegos instalados fuera de los launchers (Steam, Epic…) por su motor y archivos de datos.",
              "906 findet Spiele außerhalb der Launcher (Steam, Epic…) anhand ihrer Engine und Datendateien.",
              "906 wykrywa gry zainstalowane poza launcherrami (Steam, Epic…) po silniku i plikach danych."
            )}
          </p>

          {found === null ? (
            <div className="flex items-center gap-2 text-xs text-white/40 py-2">
              <Search className="w-3.5 h-3.5 animate-pulse" />
              {pick("Analyse du PC...", "Scanning PC...", "Analizando el PC...", "PC wird gescannt...", "Skanowanie PC...")}
            </div>
          ) : found.length === 0 ? (
            <p className="text-xs text-white/40">
              {pick(
                "Aucun autre jeu détecté : tout est déjà dans ta bibliothèque ou à ajouter via .exe ci-dessus.",
                "No other game detected: everything is already in your library or can be added with the .exe above.",
                "No se detectó ningún otro juego: todo está ya en tu biblioteca o se puede añadir con el .exe de arriba.",
                "Kein weiteres Spiel gefunden: alles ist schon in deiner Bibliothek oder kann oben per .exe hinzugefügt werden.",
                "Nie znaleziono innych gier: wszystko jest już w bibliotece lub można dodać przez .exe powyżej."
              )}
            </p>
          ) : (
            <div className="flex flex-col rounded-2xl bg-white/[0.04] p-1.5">
              {found.map((g) => (
                <div
                  key={g.exe_path}
                  className="flex items-center gap-3 px-2.5 py-2.5 rounded-xl hover:bg-white/[0.05]"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-white truncate">
                        {g.name}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-white/[0.07] text-[10px] font-medium text-white/55 shrink-0">
                        {g.engine}
                      </span>
                    </div>
                    <div className="text-[11px] text-white/35 truncate">
                      {g.exe_path}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={addingPath === g.exe_path}
                    onClick={() => void addFound(g)}
                    className="h-8 px-3.5 rounded-full bg-white text-zinc-950 inline-flex items-center gap-1.5 text-xs font-semibold hover:bg-zinc-200 shrink-0 disabled:opacity-50 transition"
                  >
                    {addingPath === g.exe_path ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Plus className="w-3.5 h-3.5" />
                    )}
                    {pick("Ajouter", "Add", "Añadir", "Hinzufügen", "Dodaj")}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
