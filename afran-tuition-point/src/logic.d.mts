type AttendanceRow = {student_id?: string; day?: string; status?: string; [key: string]: unknown};
export function attendancePercentage(records: AttendanceRow[]): number;
export const MINUTES_PER_TICK: 90;
export function isTicked(status?: string): boolean;
export function shiftIsoDay(day: string, offset: number): string;
export function teachingReport<T extends AttendanceRow>(attendance: T[], anchor: string, period: 'Weekly'|'Monthly'|'Yearly'): {
  daily: T[];
  dailyMinutes: number;
  buckets: {day: string; minutes: number}[];
  classes: number;
  minutes: number;
};
