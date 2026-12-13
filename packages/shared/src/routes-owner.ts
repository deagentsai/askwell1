import { z } from "zod";
import {
  KNOWLEDGE_FILE_TYPES,
  MAX_KNOWLEDGE_FILE_BYTES,
  MAX_KNOWLEDGE_TEXT_LENGTH,
  MAX_KNOWLEDGE_TITLE_LENGTH,
  MAX_PROJECT_NAME_LENGTH,
  MAX_WIDGET_HEADER_LENGTH,
  MAX_WIDGET_LABEL_LENGTH,
} from "./constants";
import {
  conversationSchema,
  knowledgeSourceSchema,
  messageSchema,
  projectSchema,
  widgetConfigSchema,
} from "./entities";
import { widgetAnimationSchema, widgetPositionSchema } from "./plans";

const idSchema = z.string().min(1);
const projectNameSchema = z.string().trim().min(1).max(MAX_PROJECT_NAME_LENGTH);

/** Path params: `/api/projects/:id/...` */
export const projectParamsSchema = z.object({ id: idSchema });
export type ProjectParams = z.infer<typeof projectParamsSchema>;

/** Path params: `/api/knowledge/:id`, `/api/conversations/:id` */
export const idParamsSchema = z.object({ id: idSchema });
export type IdParams = z.infer<typeof idParamsSchema>;

// ---- Projects: GET/POST /api/projects, PATCH/DELETE /api/projects/:id ----

export const listProjectsResponseSchema = z.object({ projects: z.array(projectSchema) });
export type ListProjectsResponse = z.infer<typeof listProjectsResponseSchema>;

export const createProjectRequestSchema = z.object({ name: projectNameSchema });
export type CreateProjectRequest = z.infer<typeof createProjectRequestSchema>;

export const createProjectResponseSchema = z.object({
  project: projectSchema,
  config: widgetConfigSchema,
});
export type CreateProjectResponse = z.infer<typeof createProjectResponseSchema>;

/** Only the name can be renamed. */
export const updateProjectRequestSchema = z.object({ name: projectNameSchema });
export type UpdateProjectRequest = z.infer<typeof updateProjectRequestSchema>;

export const updateProjectResponseSchema = z.object({ project: projectSchema });
export type UpdateProjectResponse = z.infer<typeof updateProjectResponseSchema>;

export const deleteResponseSchema = z.object({ ok: z.literal(true) });
export type DeleteResponse = z.infer<typeof deleteResponseSchema>;

// ---- Knowledge ----

const knowledgeTitleSchema = z.string().trim().min(1).max(MAX_KNOWLEDGE_TITLE_LENGTH);

/** POST /api/projects/:id/knowledge (paste text) */
export const addKnowledgeTextRequestSchema = z.object({
  title: knowledgeTitleSchema,
  text: z.string().trim().min(1).max(MAX_KNOWLEDGE_TEXT_LENGTH),
});
export type AddKnowledgeTextRequest = z.infer<typeof addKnowledgeTextRequestSchema>;

export const addKnowledgeTextResponseSchema = z.object({ source: knowledgeSourceSchema });
export type AddKnowledgeTextResponse = z.infer<typeof addKnowledgeTextResponseSchema>;

/** POST /api/projects/:id/knowledge/upload-url */
export const uploadUrlRequestSchema = z.object({
  title: knowledgeTitleSchema,
  fileType: z.enum(KNOWLEDGE_FILE_TYPES),
  sizeBytes: z.number().int().positive().max(MAX_KNOWLEDGE_FILE_BYTES),
});
export type UploadUrlRequest = z.infer<typeof uploadUrlRequestSchema>;

export const uploadUrlResponseSchema = z.object({
  source: knowledgeSourceSchema,
  /** One-time signed URL for the browser to upload to. */
  uploadUrl: z.string(),
});
export type UploadUrlResponse = z.infer<typeof uploadUrlResponseSchema>;

/** POST /api/projects/:id/knowledge/finalize */
export const finalizeKnowledgeRequestSchema = z.object({ sourceId: idSchema });
export type FinalizeKnowledgeRequest = z.infer<typeof finalizeKnowledgeRequestSchema>;

export const finalizeKnowledgeResponseSchema = z.object({ source: knowledgeSourceSchema });
export type FinalizeKnowledgeResponse = z.infer<typeof finalizeKnowledgeResponseSchema>;

/** GET /api/projects/:id/knowledge (list sources; `uploading` shows as processing in the UI) */
export const listKnowledgeResponseSchema = z.object({ sources: z.array(knowledgeSourceSchema) });
export type ListKnowledgeResponse = z.infer<typeof listKnowledgeResponseSchema>;

/** DELETE /api/knowledge/:id */
export const deleteKnowledgeResponseSchema = deleteResponseSchema;
export type DeleteKnowledgeResponse = DeleteResponse;

// ---- Conversations ----

/** One row of the conversation list: newest first. */
export const conversationSummarySchema = conversationSchema.extend({
  firstMessagePreview: z.string(),
  messageCount: z.number().int().nonnegative(),
});
export type ConversationSummary = z.infer<typeof conversationSummarySchema>;

/** GET /api/projects/:id/conversations */
export const listConversationsResponseSchema = z.object({
  conversations: z.array(conversationSummarySchema),
});
export type ListConversationsResponse = z.infer<typeof listConversationsResponseSchema>;

/** GET /api/conversations/:id */
export const getConversationResponseSchema = z.object({
  conversation: conversationSchema,
  messages: z.array(messageSchema),
});
export type GetConversationResponse = z.infer<typeof getConversationResponseSchema>;

// ---- Config: PATCH /api/projects/:id/config (402 if Free) ----

export const updateConfigRequestSchema = z
  .object({
    buttonColor: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Use a #rrggbb color"),
    position: widgetPositionSchema,
    label: z.string().trim().min(1).max(MAX_WIDGET_LABEL_LENGTH),
    animation: widgetAnimationSchema,
    headerText: z.string().trim().min(1).max(MAX_WIDGET_HEADER_LENGTH),
    showBadge: z.boolean(),
  })
  .partial()
  .refine((v) => Object.keys(v).length > 0, "Send at least one field");
export type UpdateConfigRequest = z.infer<typeof updateConfigRequestSchema>;

export const updateConfigResponseSchema = z.object({ config: widgetConfigSchema });
export type UpdateConfigResponse = z.infer<typeof updateConfigResponseSchema>;
