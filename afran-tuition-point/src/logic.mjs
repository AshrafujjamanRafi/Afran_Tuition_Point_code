export const attendancePercentage = records => records.length ? 100 * records.filter(record => record.status === 'present').length / records.length : 0;

export const MINUTES_PER_TICK = 90;

// Existing "late" records already appear as checked in Attendance and monthly progress.
export const isTicked = status => status === 'present' || status === 'late';

export function shiftIsoDay(day, offset) {
  const d = new Date(day + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + offset);
  return d.toISOString().slice(0, 10);
}

function saturdayOffset(day) {
  return (new Date(day + 'T00:00:00Z').getUTCDay() + 1) % 7;
}

// Use the selected Dhaka calendar day, never the save timestamp or schedule.
export function teachingReport(attendance, anchor, period) {
  const month = anchor.slice(0, 7);
  const year = anchor.slice(0, 4);
  const firstOfMonth = month + '-01';
  const offset = saturdayOffset(firstOfMonth);
  const days = new Date(Date.UTC(Number(year), Number(month.slice(5)), 0)).getUTCDate();
  const saturday = shiftIsoDay(anchor, -saturdayOffset(anchor));
  const weekEnd = shiftIsoDay(saturday, 6);
  const count = period === 'Weekly' ? 7 : period === 'Monthly' ? Math.ceil((days + offset) / 7) : 12;
  const buckets = Array.from({length: count}, (_, i) => ({
    day: period === 'Weekly' ? shiftIsoDay(saturday, i) : '',
    minutes: 0
  }));
  const daily = [];
  const seen = new Set();
  let classes = 0;
  for (const row of attendance) {
    const {student_id, day, status} = row;
    if (!student_id || !day || !isTicked(status)) continue;
    const key = student_id + '/' + day;
    if (seen.has(key)) continue;
    seen.add(key);
    if (day === anchor) daily.push(row);
    let index;
    if (period === 'Weekly') {
      if (day < saturday || day > weekEnd) continue;
      index = saturdayOffset(day);
    } else if (period === 'Monthly') {
      if (!day.startsWith(month + '-')) continue;
      index = Math.floor((Number(day.slice(8)) - 1 + offset) / 7);
    } else {
      if (!day.startsWith(year + '-')) continue;
      index = Number(day.slice(5, 7)) - 1;
    }
    buckets[index].minutes += MINUTES_PER_TICK;
    classes++;
  }
  return {daily, dailyMinutes: daily.length * MINUTES_PER_TICK, buckets, classes, minutes: classes * MINUTES_PER_TICK};
}
