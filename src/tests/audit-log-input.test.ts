import { describe, expect, it } from 'vitest';
import { parseAuditEvent } from '../../supabase/functions/_shared/audit-log-input';

describe('audit event input', () => {
  it('accepts the content.switched_off event sent by the Projects visibility switch', () => {
    expect(parseAuditEvent({
      event_type: 'content.switched_off',
      target_table: 'content_items',
      target_id: 'f3c4687d-1372-4485-8b8b-27c9fd8b2710',
    })).toEqual({
      event_type: 'content.switched_off',
      target_table: 'content_items',
      target_id: 'f3c4687d-1372-4485-8b8b-27c9fd8b2710',
      outcome: 'success',
      details: {},
    });
  });

  it('accepts the corresponding content.switched_on event', () => {
    expect(parseAuditEvent({ event_type: 'content.switched_on' })?.event_type).toBe('content.switched_on');
  });

  it('continues rejecting event names outside the allowlist', () => {
    expect(parseAuditEvent({ event_type: 'content.arbitrary' })).toBeNull();
  });
});