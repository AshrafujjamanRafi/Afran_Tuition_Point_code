export const attendancePercentage = records => records.length ? 100 * records.filter(record => record.status === 'present').length / records.length : 0;

export const hasAttendanceTick = (schedule, attendance) => attendance.some(record => record.student_id === schedule.student_id && record.day === schedule.day && record.status === 'present');
