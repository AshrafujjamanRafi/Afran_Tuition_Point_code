import {test} from 'node:test';import assert from 'node:assert/strict';import {attendancePercentage} from '../src/logic.mjs';
test('empty records',()=>assert.equal(attendancePercentage([]),0));
test('all present',()=>assert.equal(attendancePercentage([{status:'present'}]),100));
test('late and absent count in denominator only',()=>assert.equal(attendancePercentage([{status:'present'},{status:'absent'},{status:'late'},{status:'present'}]),50));

import {hasAttendanceTick} from '../src/logic.mjs';
test('schedule counts only with matching present attendance tick',()=>assert.equal(hasAttendanceTick({student_id:'s1',day:'2026-12-14'},[{student_id:'s1',day:'2026-12-14',status:'present'}]),true));
test('schedule without attendance tick is not counted',()=>assert.equal(hasAttendanceTick({student_id:'s1',day:'2026-12-14'},[]),false));
test('absent attendance is not counted as teaching hours',()=>assert.equal(hasAttendanceTick({student_id:'s1',day:'2026-12-14'},[{student_id:'s1',day:'2026-12-14',status:'absent'}]),false));
test('attendance for another student or date does not count',()=>assert.equal(hasAttendanceTick({student_id:'s1',day:'2026-12-14'},[{student_id:'s2',day:'2026-12-14',status:'present'},{student_id:'s1',day:'2026-12-13',status:'present'}]),false));
