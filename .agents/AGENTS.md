# Project Documentation Rules

For every task, feature, bug fix, refactor, setup, or implementation performed in this project, you must automatically maintain detailed and professional project documentation inside the `docs/` folder.

## Required Files
- `docs/daily_progress.md`
- `docs/architecture.md`
- `docs/api_documentation.md`
- `docs/database_design.md`
- `docs/challenges_and_solutions.md`
- `docs/setup_guide.md`
- `docs/project_overview.md`

## Documentation Workflow Rules
1. **Always update documentation automatically** after completing ANY work.
2. **Update `docs/daily_progress.md`** with a new section for each day's work using the format below.
3. **Update `docs/architecture.md`** whenever architecture changes.
4. **Update `docs/api_documentation.md`** whenever APIs are created or modified.
5. **Update `docs/database_design.md`** whenever database schema changes.
6. **Update `docs/challenges_and_solutions.md`** whenever an error or issue occurs.
7. **Keep it professional, clear, and beginner-friendly**. Ensure another developer can continue the project by reading only the docs folder.
8. **Always explain**: What was done, Why it was done, and How it was done.
9. **Never skip documentation updates.**
10. **Keep documentation synchronized with the latest codebase.**

## Template for daily_progress.md
```markdown
# Day X - YYYY-MM-DD

## Objective
- What was planned for today?

## Tasks Completed
- Detailed explanation of every task completed.
- Explain what was implemented and why.

## Implementation Details
- Explain step-by-step how the implementation was done.
- Mention important logic, algorithms, workflows, and design decisions.

## Files and Folders Created
- List every new file/folder created.

## Files Modified
- List every modified file with purpose.

## Technologies/Libraries Used
- Mention all frameworks, libraries, packages, and tools used.

## Commands Executed
` ` `bash
# Include all important commands executed
` ` `

## APIs Created or Updated
- Endpoint
- Method
- Purpose

## Database Changes
- Tables/collections added or modified.
- Schema changes.

## UI Components Created
- Components/pages created or updated.

## Challenges Faced
- Explain all issues/errors encountered.

## Solutions Implemented
- Explain exactly how each issue was solved.

## Testing Performed
- Mention testing done and results.

## Outcome
- Current status after today's work.

## Pending Work
- Remaining tasks.

## Next Day Plan
- Recommended next implementation tasks.
```

## Template for challenges_and_solutions.md entries
```markdown
### [Issue Title]
**Problem:** [Describe the problem]
**Root Cause:** [Explain the root cause]
**Solution:** [Explain the solution]
**Prevention Strategy:** [How to prevent this in the future]
```
