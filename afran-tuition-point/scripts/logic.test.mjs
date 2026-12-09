import {test} from 'node:test';import assert from 'node:assert/strict';import {attendancePercentage} from '../src/logic.mjs';
test('empty records',()=>assert.equal(attendancePercentage([]),0));
test('all present',()=>assert.equal(attendancePercentage([{status:'present'}]),100));
test('late and absent count in denominator only',()=>assert.equal(attendancePercentage([{status:'present'},{status:'absent'},{status:'late'},{status:'present'}]),50));
