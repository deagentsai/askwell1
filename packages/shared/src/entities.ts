import { z } from "zod";
import { widgetAnimationSchema, widgetPositionSchema } from "./plans";

const isoDate = z.string();

export const projectSchema = z.object({
  id: z.string(),
  name: z.string(),
  publicKey: z.string(),
  messagesUsed: z.number().int().nonnegative(),
  periodStart: isoDate,
  createdAt: isoDate,
});
export type Project = z.infer<typeof projectSchema>;

export const widgetConfigSchema = z.object({
  buttonColor: z.string(),
  position: widgetPositionSchema,
  label: z.string(),
  animation: widgetAnimationSchema,
  headerText: z.string(),
  showBadge: z.boolean(),
});
export type WidgetConfig = z.infer<typeof widgetConfigSchema>;

export const KNOWLEDGE_SOURCE_TYPES = ["text", "pdf", "md", "txt"] as const;
export const knowledgeSourceTypeSchema = z.enum(KNOWLEDGE_SOURCE_TYPES);
export type KnowledgeSourceType = z.infer<typeof knowledgeSourceTypeSchema>;

export const KNOWLEDGE_SOURCE_STATUSES = ["uploading", "processing", "ready", "failed"] as const;
export const knowledgeSourceStatusSchema = z.enum(KNOWLEDGE_SOURCE_STATUSES);
export type KnowledgeSourceStatus = z.infer<typeof knowledgeSourceStatusSchema>;

export const knowledgeSourceSchema = z.object({
  id: z.string(),
  projectId: z.string(),
  title: z.string(),
  type: knowledgeSourceTypeSchema,
  status: knowledgeSourceStatusSchema,
  createdAt: isoDate,
});
export type KnowledgeSource = z.infer<typeof knowledgeSourceSchema>;

export const conversationSchema = z.object({
  id: z.string(),
  projectId: z.string(),
  visitorId: z.string(),
  createdAt: isoDate,
});
export type Conversation = z.infer<typeof conversationSchema>;

export const MESSAGE_ROLES = ["visitor", "bot"] as const;
export const messageRoleSchema = z.enum(MESSAGE_ROLES);
export type MessageRole = z.infer<typeof messageRoleSchema>;

export const messageSchema = z.object({
  id: z.string(),
  conversationId: z.string(),
  role: messageRoleSchema,
  body: z.string(),
  createdAt: isoDate,
});
export type Message = z.infer<typeof messageSchema>;
