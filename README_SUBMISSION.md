## Submission Notes

### next test possible
- Pagination edge cases (page=0, negative values)
- Filtering behavior (exact match vs partial match)
- Validation for priority and status values
- Overdue logic edge cases

### What surprised me
- Some logic did not validate repeated operations like completing a task twice
- Filtering uses includes(), which may lead to incorrect matches

### Design decisions (assign feature)
- Rejected empty or invalid assignee with 400
- Trimmed input before saving
- Returned 404 if task not found

### Questions before production
- Should tasks be allowed to be reassigned?
- Should completing a task be idempotent or rejected?
- Should priority be validated strictly?