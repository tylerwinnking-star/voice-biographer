@AGENTS.md

# In Their Voice: working agreement

## Ship every finished task to production
Pushing `main` to GitHub makes Vercel deploy tryintheirvoice.com. After every finished task, without asking:

1. Run `npm run build` and `npm run lint`. Continue only if both are clean. If either fails, fix it or report it, and don't commit.
2. `git pull --rebase origin main`. If the rebase hits conflicts, stop: run `git rebase --abort` and ask Tyler how to resolve them.
3. Stage the work and commit to `main` with a clear message.
4. `git push origin main`, then confirm the push landed: `git status -sb` shows no "ahead".

Guardrails:
- Never commit `.env.local` or any secret, and check the staged file list before committing.
- Never force-push or rewrite history that's already on `origin`.
- If the push fails (for example, no GitHub credentials on this Mac), say so plainly with the error. Don't report the task as deployed.
- Database migrations in `supabase/migrations/` don't deploy themselves. After pushing one, remind Tyler to run it in the Supabase SQL Editor.
