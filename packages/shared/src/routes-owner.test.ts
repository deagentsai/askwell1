import { describe, expect, it } from "vitest";
import { MAX_KNOWLEDGE_FILE_BYTES } from "./constants";
import {
  addKnowledgeTextRequestSchema,
  createProjectRequestSchema,
  finalizeKnowledgeRequestSchema,
  idParamsSchema,
  updateConfigRequestSchema,
  updateProjectRequestSchema,
  uploadUrlRequestSchema,
} from "./routes-owner";

describe("projects", () => {
  it("create/rename accept a name and trim it", () => {
    expect(createProjectRequestSchema.parse({ name: "  Docs bot " }).name).toBe("Docs bot");
    expect(updateProjectRequestSchema.safeParse({ name: "New" }).success).toBe(true);
  });
  it("create/rename reject empty or too long names", () => {
    expect(createProjectRequestSchema.safeParse({ name: "  " }).success).toBe(false);
    expect(updateProjectRequestSchema.safeParse({ name: "a".repeat(101) }).success).toBe(false);
  });
  it("id params need a non-empty id", () => {
    expect(idParamsSchema.safeParse({ id: "p1" }).success).toBe(true);
    expect(idParamsSchema.safeParse({ id: "" }).success).toBe(false);
  });
});

describe("knowledge", () => {
  it("paste text: valid and invalid", () => {
    expect(addKnowledgeTextRequestSchema.safeParse({ title: "FAQ", text: "Hello" }).success).toBe(true);
    expect(addKnowledgeTextRequestSchema.safeParse({ title: "", text: "Hello" }).success).toBe(false);
    expect(addKnowledgeTextRequestSchema.safeParse({ title: "FAQ" }).success).toBe(false);
  });
  it("upload-url: accepts pdf/md/txt up to the size cap", () => {
    expect(uploadUrlRequestSchema.safeParse({ title: "A", fileType: "pdf", sizeBytes: MAX_KNOWLEDGE_FILE_BYTES }).success).toBe(true);
    expect(uploadUrlRequestSchema.safeParse({ title: "A", fileType: "md", sizeBytes: 10 }).success).toBe(true);
  });
  it("upload-url: rejects other types, zero and oversized files", () => {
    expect(uploadUrlRequestSchema.safeParse({ title: "A", fileType: "exe", sizeBytes: 10 }).success).toBe(false);
    expect(uploadUrlRequestSchema.safeParse({ title: "A", fileType: "pdf", sizeBytes: 0 }).success).toBe(false);
    expect(uploadUrlRequestSchema.safeParse({ title: "A", fileType: "pdf", sizeBytes: MAX_KNOWLEDGE_FILE_BYTES + 1 }).success).toBe(false);
  });
  it("finalize needs a sourceId", () => {
    expect(finalizeKnowledgeRequestSchema.safeParse({ sourceId: "s1" }).success).toBe(true);
    expect(finalizeKnowledgeRequestSchema.safeParse({}).success).toBe(false);
  });
});

describe("update config", () => {
  it("accepts a partial update", () => {
    expect(updateConfigRequestSchema.safeParse({ buttonColor: "#aabbcc", animation: "slide" }).success).toBe(true);
    expect(updateConfigRequestSchema.safeParse({ showBadge: false }).success).toBe(true);
  });
  it("rejects empty body, bad color, unknown position or animation", () => {
    expect(updateConfigRequestSchema.safeParse({}).success).toBe(false);
    expect(updateConfigRequestSchema.safeParse({ buttonColor: "red" }).success).toBe(false);
    expect(updateConfigRequestSchema.safeParse({ position: "middle" }).success).toBe(false);
    expect(updateConfigRequestSchema.safeParse({ animation: "spin" }).success).toBe(false);
  });
});
