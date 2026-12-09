export const attendancePercentage = records => records.length ? 100 * records.filter(record => record.status === 'present').length / records.length : 0;
