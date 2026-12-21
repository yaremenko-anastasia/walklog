# WalkLog

[Open WalkLog](https://yaremenko-anastasia.github.io/walklog/)

A dog walking journal for two people. Start a timer on one phone, finish on another and leave a note. Joint walks count once in the weekly summary.

## Try it

Choose **Back to local log** for a sample household without signing in. Local walks remain in that browser.

For cloud sync, each walker selects **Continue with Google** and signs in with their own account. The first walker creates a shared log and opens **Invite second walker → Generate code**. The second walker enters that code under **Join shared log** within 15 minutes. Both can edit all shared entries. The owner can revoke access. Google sign-in does not require email delivery. Use a regular browser and return to the same browser after signing in.

## Implementation

React, TypeScript, esbuild and Supabase. The client polls every five seconds while visible. The PostgreSQL function uses membership checks, one-time invitations, row locks and version checks. A stale write cannot replace a newer log. Local data is never automatically uploaded.

Run `pnpm install`, `pnpm build` and `node check-db.mjs`. Deploy the generated WalkLog.html as docs/index.html. For a separate deployment use a new Supabase project, apply cloud.sql once, set your own public URL and publishable key in cloud-config.ts, and configure the Auth site URL and Google OAuth provider in Supabase. Keep the client secret in the dashboard only. Never include a server key in the client.
