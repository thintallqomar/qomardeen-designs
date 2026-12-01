import { describe, expect, it } from 'vitest';
import { countFailuresForIp } from '../../supabase/functions/_shared/login-guard';

describe('administrator sign-in failure scope', () => {
  it('counts failures only for the requesting connection', () => {
    const attempts = [
      { success: false, ip_hash: 'requesting-connection' },
      { success: false, ip_hash: 'other-connection' },
      { success: true, ip_hash: 'requesting-connection' },
    ];

    expect(countFailuresForIp(attempts, 'requesting-connection')).toBe(1);
  });
});