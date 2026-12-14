export function attendancePercentage(records: {status?: string; [key:string]: unknown}[]): number;

export function hasAttendanceTick(schedule: {student_id?: string; day?: string}, attendance: {student_id?: string; day?: string; status?: string}[]): boolean;
