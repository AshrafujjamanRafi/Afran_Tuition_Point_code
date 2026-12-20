import {test} from 'node:test';
import assert from 'node:assert/strict';
import {attendancePercentage, isTicked, teachingReport} from '../src/logic.mjs';

test('empty records',()=>assert.equal(attendancePercentage([]),0));
test('all present',()=>assert.equal(attendancePercentage([{status:'present'}]),100));
test('late and absent count in denominator only',()=>assert.equal(attendancePercentage([{status:'present'},{status:'absent'},{status:'late'},{status:'present'}]),50));

const day = '2026-12-20';
const tick = (student_id, date=day, status='present') => ({student_id,day:date,status});
const weekly = rows => teachingReport(rows, day, 'Weekly');

test('a tick counts as 90 minutes without any schedule',()=>{
  assert.equal(weekly([tick('a')]).minutes,90);
  assert.equal(weekly([tick('a')]).dailyMinutes,90);
  assert.equal(weekly([tick('a')]).classes,1);
});
test('task state and schedule length cannot create hours',()=>{
  const tasks = [{day,is_done:true},{day,is_done:false,student_id:'a',start_time:'01:00',end_time:'08:00'}];
  assert.equal(weekly(tasks).minutes,0);
  assert.equal(weekly([...tasks,tick('a')]).minutes,90);
});
test('only one tick per student per day, with separate credit across days',()=>{
  const result=weekly([tick('a'),tick('a'),tick('b'),tick('a','2026-12-21')]);
  assert.equal(result.minutes,270);
  assert.equal(result.dailyMinutes,180);
  assert.equal(result.daily.length,2);
});
test('undo then recheck does not accumulate extra hours',()=>{
  const row=tick('a');
  assert.equal(weekly([row]).minutes,90);
  row.status='absent';
  assert.equal(weekly([row]).minutes,0);
  row.status='present';
  assert.equal(weekly([row]).minutes,90);
});
test('legacy checked late rows get the same duration, irrespective of the save timestamp',()=>{
  const old={...tick('a','2024-02-29','late'),marked_at:'2025-01-01T20:30:00Z'};
  assert.equal(isTicked(old.status),true);
  assert.equal(teachingReport([old],'2024-02-29','Monthly').minutes,90);
  assert.equal(isTicked('absent'),false);
  assert.equal(isTicked(undefined),false);
});
test('Saturday to Friday includes both endpoints across month and year changes',()=>{
  const data=['2025-12-26','2025-12-27','2026-01-02','2026-01-03'].map(d=>tick('a',d));
  const report=teachingReport(data,'2026-01-01','Weekly');
  assert.deepEqual(report.buckets.map(b=>b.minutes),[90,0,0,0,0,0,90]);
  assert.equal(report.minutes,180);
  assert.equal(report.dailyMinutes,0);
});
test('month and year reports exclude ticks outside their range',()=>{
  const rows=['2025-12-31','2026-01-01','2026-01-31','2026-02-01','2026-12-31','2027-01-01'].map(d=>tick('a',d));
  const monthly=teachingReport(rows,'2026-01-01','Monthly');
  assert.deepEqual(monthly.buckets.map(b=>b.minutes),[90,0,0,0,0,90]);
  const yearly=teachingReport(rows,'2026-01-01','Yearly');
  assert.equal(yearly.minutes,360);
  assert.equal(yearly.buckets.length,12);
  assert.equal(yearly.buckets[0].minutes,180);
  assert.equal(yearly.buckets[11].minutes,90);
  for (const r of [monthly,yearly]) assert.equal(r.buckets.reduce((sum,b)=>sum+b.minutes,0),r.minutes);
});
