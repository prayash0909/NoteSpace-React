import { useEffect, useRef, useState } from "react";
import {
  FileText,
  Search,
  Plus,
  Settings,
  Moon,
  Sun,
  Pin,
  Tag,
  PanelLeft,
  Trash2,
  Download,
  Upload,
} from "lucide-react";

import { useNoteStore } from "./store/noteStore";
import MarkdownEditor from "./components/MarkdownEditor";

function App() {
  const [search, setSearch] = useState("");
  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem("notespace-theme") === "dark",
  );
  const [showPinned, setShowPinned] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const importInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    localStorage.setItem("notespace-theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  const notes = useNoteStore((state) => state.notes);
  const categories = useNoteStore((state) => state.categories);
  const selectedId = useNoteStore((state) => state.selectedId);

  const addNote = useNoteStore((state) => state.addNote);
  const updateNote = useNoteStore((state) => state.updateNote);
  const updateNoteCategory = useNoteStore((state) => state.updateNoteCategory);
  const deleteNote = useNoteStore((state) => state.deleteNote);
  const selectNote = useNoteStore((state) => state.selectNote);
  const togglePin = useNoteStore((state) => state.togglePin);
  const addCategory = useNoteStore((state) => state.addCategory);

  const selectedNote = notes.find((note) => note.id === selectedId);

  const filteredNotes = notes.filter((note) => {
    const matchesSearch = `${note.title} ${note.content} ${note.category}`
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesPinned = showPinned ? note.pinned === true : true;

    const matchesCategory = selectedCategory
      ? note.category === selectedCategory
      : true;

    return matchesSearch && matchesPinned && matchesCategory;
  });

  const handleDelete = (id: number) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this note?",
    );

    if (confirmed) deleteNote(id);
  };

  const handleAddNote = () => {
    setShowPinned(false);
    setSelectedCategory(null);
    addNote();
  };

  const handleAllNotes = () => {
    setShowPinned(false);
    setSelectedCategory(null);
  };

  const handlePinned = () => {
    setShowPinned(true);
    setSelectedCategory(null);
  };

  const handleCategory = (category: string) => {
    setShowPinned(false);
    setSelectedCategory(category);
  };

  const handleAddCategory = () => {
    const category = window.prompt("Enter new category name:");

    if (!category?.trim()) return;

    const trimmedCategory = category.trim();

    const alreadyExists = categories.some(
      (item) => item.toLowerCase() === trimmedCategory.toLowerCase(),
    );

    if (alreadyExists) {
      window.alert("This category already exists.");
      return;
    }

    addCategory(trimmedCategory);
    setShowPinned(false);
    setSelectedCategory(trimmedCategory);
  };

  const downloadFile = (filename: string, content: string, type: string) => {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = filename;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  const handleExportNote = () => {
    const latestState = useNoteStore.getState();

    const latestNote = latestState.notes.find(
      (note) => note.id === latestState.selectedId,
    );

    if (!latestNote) return;

    const markdown = `# ${latestNote.title}\n\n${latestNote.content}`;

    const filename =
      (latestNote.title || "untitled-note").replace(/[<>:"/\\|?*]/g, "-") +
      ".md";

    downloadFile(filename, markdown, "text/markdown;charset=utf-8");
  };

  const handleExportAll = () => {
    const latestNotes = useNoteStore.getState().notes;

    if (latestNotes.length === 0) return;

    const json = JSON.stringify(latestNotes, null, 2);

    downloadFile(
      "notespace-backup.json",
      json,
      "application/json;charset=utf-8",
    );
  };

  const handleImportAll = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    try {
      const parsed: unknown = JSON.parse(await file.text());

      if (!Array.isArray(parsed)) {
        throw new Error("The backup must contain a JSON array of notes.");
      }

      const validNotes = parsed.filter(
        (item): item is import("./store/noteStore").Note =>
          typeof item === "object" &&
          item !== null &&
          typeof item.id === "number" &&
          typeof item.title === "string" &&
          typeof item.content === "string" &&
          typeof item.category === "string" &&
          typeof item.createdAt === "string" &&
          typeof item.updatedAt === "string",
      );

      if (validNotes.length !== parsed.length || validNotes.length === 0) {
        throw new Error("No valid notes were found in this backup.");
      }

      const existing = useNoteStore.getState();
      const usedIds = new Set(existing.notes.map((note) => note.id));

      let nextId = Date.now();

      const imported = validNotes.map((note) => {
        let id = note.id;

        if (usedIds.has(id)) {
          while (usedIds.has(nextId)) nextId += 1;

          id = nextId;
          nextId += 1;
        }

        usedIds.add(id);

        return {
          ...note,
          id,
          pinned: Boolean(note.pinned),
        };
      });

      const merged = [...imported, ...existing.notes];

      const importedCategories = imported.map((note) => note.category);

      useNoteStore.setState({
        notes: merged,
        categories: [
          ...new Set([...existing.categories, ...importedCategories]),
        ],
        selectedId: imported[0].id,
      });

      setShowPinned(false);
      setSelectedCategory(null);

      window.alert(`${imported.length} note(s) imported successfully.`);
    } catch (error) {
      window.alert(
        error instanceof Error ? error.message : "Unable to import this file.",
      );
    } finally {
      event.target.value = "";
    }
  };

  const pageTitle = showPinned
    ? "Pinned Notes"
    : selectedCategory || "My Notes";

  return (
    <div
      className={`min-h-screen w-full min-w-0 overflow-x-hidden ${
        darkMode ? "dark" : ""
      }`}
    >
      <div className="flex min-h-screen w-full min-w-0 flex-col bg-[#f8f9fc] text-slate-800 dark:bg-[#111318] dark:text-slate-100 md:flex-row">
        {/* Sidebar */}
        <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-[#191c23] md:flex md:flex-col">
          <div className="mb-10 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <FileText size={22} />
            </div>

            <div>
              <h1 className="text-xl font-bold">NoteSpace</h1>
              <p className="text-xs text-slate-400">Your personal workspace</p>
            </div>
          </div>

          <button
            onClick={handleAddNote}
            className="mb-8 flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 font-medium text-white transition hover:bg-indigo-700"
          >
            <Plus size={18} />
            New Note
          </button>

          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Workspace
          </p>

          <button
            onClick={handleAllNotes}
            className={`mb-2 flex items-center gap-3 rounded-lg px-3 py-3 text-left ${
              !showPinned && !selectedCategory
                ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300"
                : "text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            <FileText size={18} />
            All Notes
            <span className="ml-auto text-xs">{notes.length}</span>
          </button>

          <button
            onClick={handlePinned}
            className={`flex items-center gap-3 rounded-lg px-3 py-3 text-left ${
              showPinned
                ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300"
                : "text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            <Pin size={18} />
            Pinned
            <span className="ml-auto text-xs">
              {notes.filter((note) => note.pinned).length}
            </span>
          </button>

          <div className="mb-3 mt-9 flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Categories
            </p>

            <button
              onClick={handleAddCategory}
              title="Add category"
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-indigo-600 dark:hover:bg-slate-800"
            >
              <Plus size={16} />
            </button>
          </div>

          {categories.map((category) => (
            <button
              key={category}
              onClick={() => handleCategory(category)}
              className={`flex items-center gap-3 rounded-lg px-3 py-3 text-left text-sm transition ${
                selectedCategory === category
                  ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300"
                  : "text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              }`}
            >
              <Tag size={16} />

              <span className="min-w-0 flex-1 truncate">{category}</span>

              <span className="text-xs">
                {notes.filter((note) => note.category === category).length}
              </span>
            </button>
          ))}

          <div className="mt-auto border-t border-slate-200 pt-5 dark:border-slate-700">
            <button className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">
              <Settings size={18} />
              Settings
            </button>
          </div>
        </aside>

        {/* Notes List */}
        <section className="w-full min-w-0 border-b border-slate-200 bg-white dark:border-slate-700 dark:bg-[#191c23] md:w-80 md:shrink-0 md:border-b-0 md:border-r">
          <div className="border-b border-slate-200 p-4 dark:border-slate-700 sm:p-5">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h2 className="truncate text-xl font-bold">{pageTitle}</h2>

                <p className="mt-1 text-sm text-slate-400">
                  {filteredNotes.length} notes in your workspace
                </p>
              </div>

              <button
                onClick={() => setDarkMode((previous) => !previous)}
                className="shrink-0 rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-slate-800"
                title="Toggle theme"
                aria-label="Toggle dark and light theme"
              >
                {darkMode ? <Sun size={19} /> : <Moon size={19} />}
              </button>
            </div>

            <div className="flex min-w-0 items-center gap-2 rounded-xl bg-slate-100 px-3 py-3 dark:bg-slate-800">
              <Search size={18} className="shrink-0 text-slate-400" />

              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search notes..."
                className="w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-slate-400"
              />
            </div>
          </div>

          <div className="space-y-2 p-3">
            {filteredNotes.map((note) => (
              <div
                key={note.id}
                className={`flex min-w-0 items-start gap-2 rounded-xl p-3 transition ${
                  selectedId === note.id
                    ? "bg-indigo-50 ring-1 ring-indigo-200 dark:bg-indigo-950 dark:ring-indigo-800"
                    : "hover:bg-slate-50 dark:hover:bg-slate-800"
                }`}
              >
                <button
                  onClick={() => selectNote(note.id)}
                  className="min-w-0 flex-1 text-left"
                >
                  <h3 className="mb-2 flex min-w-0 items-center gap-2 font-semibold">
                    <span className="min-w-0 wrap-break-words">
                      {note.title}
                    </span>

                    {note.pinned && (
                      <Pin size={14} className="shrink-0 text-indigo-600" />
                    )}
                  </h3>

                  <p className="mb-3 line-clamp-2 wrap-break-words text-sm text-slate-500">
                    {note.content || "No content yet..."}
                  </p>

                  <span className="inline-block max-w-full truncate rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-500 dark:bg-slate-700">
                    {note.category}
                  </span>
                </button>

                <button
                  onClick={() => togglePin(note.id)}
                  title={note.pinned ? "Unpin note" : "Pin note"}
                  aria-label={note.pinned ? "Unpin note" : "Pin note"}
                  className={`shrink-0 rounded-lg p-2 transition-colors ${
                    note.pinned
                      ? "bg-indigo-100 text-indigo-600 dark:bg-indigo-950"
                      : "text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`}
                >
                  <Pin size={16} />
                </button>

                <button
                  onClick={() => handleDelete(note.id)}
                  title="Delete note"
                  aria-label="Delete note"
                  className="shrink-0 rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}

            {filteredNotes.length === 0 && (
              <p className="p-5 text-center text-sm text-slate-400">
                {showPinned ? "No pinned notes yet." : "No notes found."}
              </p>
            )}
          </div>
        </section>

        {/* Editor */}
        <main className="flex min-h-[70vh] w-full min-w-0 flex-1 flex-col overflow-hidden">
          <header className="flex min-h-16 w-full min-w-0 flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 dark:border-slate-700 sm:px-6 md:flex-nowrap md:px-8">
            <div className="flex min-w-0 items-center gap-3 text-sm text-slate-400">
              <PanelLeft size={18} className="shrink-0" />
              <span className="truncate">Workspace / Notes</span>
            </div>

            <div className="flex w-full min-w-0 flex-wrap items-center gap-2 md:w-auto">
              <input
                ref={importInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleImportAll}
                className="hidden"
                aria-label="Import notes from JSON backup"
              />

              <button
                onClick={() => importInputRef.current?.click()}
                className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                title="Import notes from a JSON backup"
              >
                <Upload size={16} />
                Import
              </button>

              <button
                onClick={handleExportNote}
                disabled={!selectedNote}
                className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                title="Export selected note as Markdown"
              >
                <Download size={16} />
                Export Note
              </button>

              <button
                onClick={handleExportAll}
                disabled={notes.length === 0}
                className="flex items-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-sm text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
                title="Export all notes as JSON"
              >
                <Download size={16} />
                Export All
              </button>

              <span className="hidden text-xs text-emerald-600 sm:inline">
                All changes saved locally
              </span>
            </div>
          </header>

          {selectedNote ? (
            <div className="mx-auto w-full min-w-0 max-w-5xl flex-1 px-4 py-7 sm:px-8 sm:py-10">
              <input
                value={selectedNote.title}
                onChange={(event) =>
                  updateNote(selectedNote.id, "title", event.target.value)
                }
                placeholder="Untitled Note"
                className="mb-6 w-full min-w-0 bg-transparent text-2xl font-bold tracking-tight outline-none placeholder:text-slate-300 sm:text-4xl"
              />

              <div className="mb-8 flex min-w-0 items-center gap-3 text-sm text-slate-400">
                <Tag size={15} className="shrink-0" />

                <select
                  value={selectedNote.category}
                  onChange={(event) =>
                    updateNoteCategory(selectedNote.id, event.target.value)
                  }
                  className="max-w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-[#191c23] dark:text-slate-300"
                >
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <div className="w-full min-w-0">
                <MarkdownEditor
                  content={selectedNote.content}
                  onChange={(value) =>
                    updateNote(selectedNote.id, "content", value)
                  }
                />
              </div>
            </div>
          ) : (
            <div className="flex min-h-[50vh] w-full flex-1 items-center justify-center px-4 text-center text-slate-400">
              No notes available. Create a new note to get started.
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
