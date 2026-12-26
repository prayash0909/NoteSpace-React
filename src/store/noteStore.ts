import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface Note {
  id: number;
  title: string;
  content: string;
  category: string;
  pinned?: boolean;
  createdAt: string;
  updatedAt: string;
}

interface NoteState {
  notes: Note[];
  categories: string[];
  selectedId: number | null;

  addNote: () => void;
  updateNote: (id: number, field: "title" | "content", value: string) => void;
  updateNoteCategory: (id: number, category: string) => void;
  deleteNote: (id: number) => void;
  selectNote: (id: number) => void;
  togglePin: (id: number) => void;
  addCategory: (category: string) => void;
}

const initialCategories = ["Development", "Personal", "Getting Started"];

const initialNotes: Note[] = [
  {
    id: 1,
    title: "Welcome to NoteSpace",
    content: "Your personal space for ideas, notes, and knowledge.",
    category: "Getting Started",
    pinned: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 2,
    title: "React Learning Notes",
    content: "Components, props, state, hooks, and React Router.",
    category: "Development",
    pinned: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 3,
    title: "Project Ideas",
    content: "Build useful applications and improve coding skills.",
    category: "Personal",
    pinned: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 4,
    title: "JavaScript Concepts",
    content: "Closures, promises, async/await, and array methods.",
    category: "Development",
    pinned: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 5,
    title: "Daily Goals",
    content: "Practice coding, learn something new, and stay consistent.",
    category: "Personal",
    pinned: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export const useNoteStore = create<NoteState>()(
  persist(
    (set) => ({
      notes: initialNotes,
      categories: initialCategories,
      selectedId: 1,

      addNote: () => {
        const now = new Date().toISOString();

        const newNote: Note = {
          id: Date.now(),
          title: "Untitled Note",
          content: "",
          category: "Personal",
          pinned: false,
          createdAt: now,
          updatedAt: now,
        };

        set((state) => ({
          notes: [newNote, ...state.notes],
          selectedId: newNote.id,
        }));
      },

      updateNote: (id, field, value) =>
        set((state) => ({
          notes: state.notes.map((note) =>
            note.id === id
              ? {
                  ...note,
                  [field]: value,
                  updatedAt: new Date().toISOString(),
                }
              : note,
          ),
        })),

      updateNoteCategory: (id, category) =>
        set((state) => ({
          notes: state.notes.map((note) =>
            note.id === id
              ? {
                  ...note,
                  category,
                  updatedAt: new Date().toISOString(),
                }
              : note,
          ),
        })),

      deleteNote: (id) =>
        set((state) => {
          const remainingNotes = state.notes.filter((note) => note.id !== id);

          return {
            notes: remainingNotes,
            selectedId:
              state.selectedId === id
                ? (remainingNotes[0]?.id ?? null)
                : state.selectedId,
          };
        }),

      selectNote: (id) => set({ selectedId: id }),

      togglePin: (id) =>
        set((state) => ({
          notes: state.notes.map((note) =>
            note.id === id ? { ...note, pinned: !note.pinned } : note,
          ),
        })),

      addCategory: (category) =>
        set((state) => {
          const trimmedCategory = category.trim();

          if (
            !trimmedCategory ||
            state.categories.some(
              (item) => item.toLowerCase() === trimmedCategory.toLowerCase(),
            )
          ) {
            return state;
          }

          return {
            categories: [...state.categories, trimmedCategory],
          };
        }),
    }),
    {
      name: "notespace-storage",
    },
  ),
);
