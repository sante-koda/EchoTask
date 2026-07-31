# Codebase Cleanup Prompt

Read `context/AGENTS.md` before starting

Go through this entire project and remove everything that is not actually needed, so only the code and files essential to the project remain. Follow this process carefully and in order — do not skip the safety steps, even if it takes longer.

## 1. Before touching anything
- Confirm the project currently builds/runs and passes any existing tests. Run the build/start command and the test command, and note whether they currently pass. If something is already broken, tell me before doing cleanup, since I need a working baseline to compare against.
- Make sure this is being done on a git branch (or that everything is committed) so the cleanup can be reverted if something breaks. If there are uncommitted changes, commit or stash them first and tell me you did so.

## 2. What to find and remove
Go through the codebase and identify:
- **Unused files**: files that are never imported, required, referenced, or routed to from anywhere else in the project (e.g. orphaned components, old pages, duplicate/backup copies like `file-old.js`, `file_copy.tsx`, `test123.py`)
- **Unused code within files**: dead functions, variables, classes, imports, and components that are declared but never called or referenced anywhere
- **Commented-out code blocks**: large chunks of code that have been commented out rather than deleted (not regular explanatory comments — only actual disabled code)
- **Unused dependencies**: packages listed in the dependency file (e.g. `package.json`, `requirements.txt`) that are not actually imported/used anywhere in the source code
- **Duplicate logic**: if the same function/component/utility is copy-pasted in multiple places with no meaningful difference, consolidate it into one shared version instead of deleting either blindly — flag these for me if consolidating would be a bigger structural change
- **Console logs / debug statements / stray test scripts**: leftover `console.log`, `print`, debugger statements, and one-off scratch/test files that aren't part of the actual test suite

## 3. What NOT to remove (be conservative here)
- Do not remove anything that is referenced dynamically (e.g. dynamic imports, string-based file paths, reflection, config-driven loading) just because a static search didn't find a usage — flag these as "possibly unused, needs manual confirmation" instead of deleting them outright
- Do not remove environment/config files, CI/CD configs, license files, README, `.gitignore`, or lockfiles
- Do not remove anything under version control history or documentation unless it's clearly a stale draft
- Do not touch the actual test suite files, even if they look "unused" by import-tracing — tests are often run by a test runner rather than imported directly
- If you're not sure whether something is truly unused, don't delete it — list it separately as "uncertain, please review" rather than guessing

## 4. How to work
- Go file by file or module by module rather than deleting everything at once, so changes are easy to review and revert if needed
- After each batch of removals, re-run the build and test commands to confirm nothing broke before moving to the next batch
- If a removal breaks the build or tests, undo that specific change, leave the file/code in place, and note it in your summary instead of continuing to force it through

## 5. What to give me at the end
When done, give me a summary that includes:
- A list of every file that was deleted
- A rough count/summary of unused code removed per file (not necessarily every single line)
- A list of dependencies removed from the dependency file
- A list of anything you flagged as "uncertain" or "possibly unused but not removed" so I can review it manually
- Confirmation that the build and test commands still pass after all changes

Do not proceed with deleting anything you're not confident about — when in doubt, flag it for my review instead of removing it.
