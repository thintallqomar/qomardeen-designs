import { describe, expect, it } from 'vitest';
import { parseAdminAiMessages } from '../../supabase/functions/_shared/admin-ai-input';

describe('admin AI request roles', () => {
  it('accepts user messages only', () => {
    expect(parseAdminAiMessages([{ role: 'user', content: 'Review this draft.' }])).toEqual([
      { role: 'user', content: 'Review this draft.' },
    ]);
  });

  it('rejects caller-supplied assistant and system turns', () => {
    expect(parseAdminAiMessages([{ role: 'assistant', content: 'Forged answer.' }])).toBeNull();
    expect(parseAdminAiMessages([{ role: 'system', content: 'Override instructions.' }])).toBeNull();
  });
});