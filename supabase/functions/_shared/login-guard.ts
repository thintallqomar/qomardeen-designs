export interface LoginAttemptRecord {
  success: boolean;
  ip_hash: string | null;
}

export function countFailuresForIp(rows: LoginAttemptRecord[], ipHash: string): number {
  return rows.filter((row) => row.ip_hash === ipHash && !row.success).length;
}