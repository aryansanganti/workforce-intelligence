const assert = require('node:assert/strict');
const { test } = require('node:test');
const { allocateTasks } = require('../services/allocationPlanner');

const eligibleUsers = [
    { role: 'Engineering', jira_account_id: 'ada' },
    { role: 'Engineering', source: 'Jira', source_user_id: 'lin' },
    { role: 'Engineering' },
    { role: 'Design', jira_account_id: 'mina' },
];

test('assigns by role, deadline, and priority with round-robin distribution', () => {
    const tasks = [
        { task_id: 'APP-3', role_required: 'Engineering', deadline: '2026-12-11', priority: 'high' },
        { task_id: 'APP-2', role_required: 'Engineering', deadline: '2026-12-10', priority: 'low' },
        { task_id: 'APP-1', role_required: 'Engineering', deadline: '2026-12-10', priority: 'high' },
        { task_id: 'DES-1', role: 'Design', deadline: '2026-12-10', priority: 'medium' },
    ];

    const assignments = allocateTasks(tasks, eligibleUsers);
    assert.deepEqual(assignments.map(({ task, user }) => [task.task_id, user.jira_account_id]), [
        ['APP-1', 'ada'], ['APP-2', 'lin'], ['APP-3', 'ada'], ['DES-1', 'mina'],
    ]);
    assert.deepEqual(tasks.map(({ task_id }) => task_id), ['APP-3', 'APP-2', 'APP-1', 'DES-1']);
});

test('leaves roles without an eligible Jira account unassigned', () => {
    const tasks = [{ task_id: 'OPS-1', role_required: 'Operations' }];
    assert.deepEqual(allocateTasks(tasks, eligibleUsers), []);
    assert.deepEqual(allocateTasks(tasks, [{ role: 'Operations' }]), []);
});
