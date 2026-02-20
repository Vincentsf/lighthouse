const NOTES_STORAGE_KEY = "aias_admin_notes";

const defaultNotes = [];

export function getStoredNotes() {
  if (typeof window === "undefined") {
    return defaultNotes;
  }

  try {
    const raw = window.localStorage.getItem(NOTES_STORAGE_KEY);
    if (!raw) {
      return defaultNotes;
    }

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return defaultNotes;
    }

    return parsed.map(normalizeNote).filter(Boolean);
  } catch {
    return defaultNotes;
  }
}

function normalizeNote(note) {
  return {
    id: typeof note?.id === "string" ? note.id : Date.now().toString(),
    title: typeof note?.title === "string" ? note.title : "Untitled Notes",
    exam: typeof note?.exam === "string" ? note.exam : "General",
    subject: typeof note?.subject === "string" ? note.subject : "General",
    fileType: note?.fileType === "PDF" || note?.fileType === "Document" ? note.fileType : "PDF",
    uploadedOn: typeof note?.uploadedOn === "string" ? note.uploadedOn : new Date().toISOString().split('T')[0],
    description:
      typeof note?.description === "string" && note.description.trim() ? note.description : "Notes uploaded by admin.",
    fileUrl: typeof note?.fileUrl === "string" ? note.fileUrl : "",
    blogContent:
      typeof note?.blogContent === "string" && note.blogContent.trim()
        ? note.blogContent
        : (typeof note?.description === "string" ? note.description : "Notes uploaded by admin.")
  };
}

export function saveStoredNotes(notes) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes));
}

export function addNote(noteData) {
  const notes = getStoredNotes();
  const newNote = normalizeNote({
    id: Date.now().toString(),
    ...noteData,
    uploadedOn: new Date().toISOString().split('T')[0]
  });

  notes.unshift(newNote);
  saveStoredNotes(notes);
  return newNote;
}

export function deleteNote(noteId) {
  const notes = getStoredNotes();
  const filtered = notes.filter((note) => note.id !== noteId);
  saveStoredNotes(filtered);
  return filtered;
}

export function getNotesByExam(exam) {
  const notes = getStoredNotes();
  return notes.filter((note) => note.exam === exam || note.exam === "General");
}
