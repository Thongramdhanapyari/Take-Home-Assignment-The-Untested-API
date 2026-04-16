## Bug: Task can be completed multiple times

### Location
src/services/taskService.js (completeTask function)

### Expected behavior
A task that is already completed should not be allowed to be completed again. The API should return 400.

### Actual behavior
The API allows completing the same task multiple times and returns 200.

### How I discovered it
I wrote a test that completes a task twice. The second request returned 200 instead of failing.

### Why it happens
There is no check to verify whether the task is already completed before updating it.

### Fix
Added a check:
if (task.completedAt || task.status === 'done') {
  return 'already_completed';
}
and handled it in the route to return 400.