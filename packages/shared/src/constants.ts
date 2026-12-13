/** Largest knowledge file accepted, in bytes (10 MB). The storage bucket enforces the same size. */
export const MAX_KNOWLEDGE_FILE_BYTES = 10 * 1024 * 1024;

/** Longest chat message a visitor may send, in characters. */
export const MAX_MESSAGE_LENGTH = 1000;

export const MAX_PROJECT_NAME_LENGTH = 100;
export const MAX_KNOWLEDGE_TITLE_LENGTH = 200;
/** Longest pasted knowledge text, in characters. */
export const MAX_KNOWLEDGE_TEXT_LENGTH = 200_000;
export const MAX_WIDGET_LABEL_LENGTH = 40;
export const MAX_WIDGET_HEADER_LENGTH = 80;
export const MAX_VISITOR_ID_LENGTH = 100;

/** File types that can be uploaded as knowledge, with their MIME types. */
export const KNOWLEDGE_FILE_TYPES = ["pdf", "md", "txt"] as const;
export const KNOWLEDGE_FILE_MIME_TYPES = {
  pdf: "application/pdf",
  md: "text/markdown",
  txt: "text/plain",
} as const;
