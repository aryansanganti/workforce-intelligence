const PRIORITY_ORDER = { high: 3, medium: 2, low: 1 };

function sortTasksByDeadlineAndPriority(tasks) {
    return [...tasks].sort((a, b) => {
        const da = a.deadline ? new Date(a.deadline).getTime() : 0;
        const db = b.deadline ? new Date(b.deadline).getTime() : 0;
        if (da !== db) return da - db;
        return (PRIORITY_ORDER[b.priority] || 0) - (PRIORITY_ORDER[a.priority] || 0);
    });
}

function allocateTasks(tasks, users) {
    const assignments = [];
    const byRole = {};
    for (const t of tasks) {
        const r = t.role_required || t.role;
        if (!byRole[r]) byRole[r] = [];
        byRole[r].push(t);
    }
    for (const role of Object.keys(byRole)) {
        const roleUsers = users
            .filter(
                (u) =>
                    u.role === role && (u.jira_account_id || (u.source === 'Jira' && u.source_user_id))
            )
            .map((u) => ({
                ...(u.toObject ? u.toObject() : u),
                jira_account_id: u.jira_account_id || (u.source === 'Jira' ? u.source_user_id : null),
            }))
            .filter((u) => u.jira_account_id);
        const roleTasks = sortTasksByDeadlineAndPriority(byRole[role]);
        if (roleUsers.length === 0) continue;
        roleTasks.forEach((task, i) => {
            const user = roleUsers[i % roleUsers.length];
            assignments.push({ task, user });
        });
    }
    return assignments;
}

module.exports = { allocateTasks };
