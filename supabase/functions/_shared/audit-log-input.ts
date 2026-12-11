export const auditEventTypes = [
  "auth.login.success",
  "auth.logout",
  "auth.password_reset_requested",
  "content.created",
  "content.updated",
  "content.published",
  "content.unpublished",
  "content.deleted",
  "content.publish_denied",
  "content.switched_on",
  "content.switched_off",
  "media.uploaded",
  "media.deleted",
  "role.changed",
] as const;

const auditEventTypeSet = new Set<string>(auditEventTypes);
const auditOutcomes = new Set(["success", "denied", "error"]);

export type AuditEvent = {
  event_type: (typeof auditEventTypes)[number];
  target_table?: string;
  target_id?: string;
  outcome: "success" | "denied" | "error";
  details: Record<string, unknown>;
};

/** Validates the exact audit payload shape shared by the edge handler and tests. */
export function parseAuditEvent(raw: unknown): AuditEvent | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;

  const value = raw as Record<string, unknown>;
  if (typeof value.event_type !== "string" || !auditEventTypeSet.has(value.event_type)) return null;
  if (value.target_table !== undefined && (typeof value.target_table !== "string" || value.target_table.trim().length > 64)) return null;
  if (value.target_id !== undefined && (typeof value.target_id !== "string" || value.target_id.trim().length > 128)) return null;
  if (value.outcome !== undefined && (typeof value.outcome !== "string" || !auditOutcomes.has(value.outcome))) return null;
  if (value.details !== undefined && (!value.details || typeof value.details !== "object" || Array.isArray(value.details))) return null;

  return {
    event_type: value.event_type as AuditEvent["event_type"],
    ...(typeof value.target_table === "string" ? { target_table: value.target_table.trim() } : {}),
    ...(typeof value.target_id === "string" ? { target_id: value.target_id.trim() } : {}),
    outcome: (value.outcome as AuditEvent["outcome"] | undefined) ?? "success",
    details: (value.details as Record<string, unknown> | undefined) ?? {},
  };
}