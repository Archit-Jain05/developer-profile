# Working on this project

## On the Raspberry Pi (homelab)

- The Pi has about 3.7 GB of RAM, shared with other services. Keep available memory at or
  above 500 MB: cap Node with `NODE_OPTIONS=--max-old-space-size=512`, stop dev servers if
  memory runs low, and don't run a headless browser or a full `pnpm build` unless asked.
- Dev servers there can be opened through the Cloudflare tunnel at
  `https://dev-<port>.architjain.in` (password protected). For that the server must:
  - use a port from 5170 to 5199 (Vite's default 5173 is fine),
  - listen on all addresses (`pnpm dev --host`),
  - accept the host name: `server.allowedHosts: [".architjain.in"]` in the Vite config.
- Stop only the servers you started.

## Anywhere

- `pnpm dev` runs the site. Without `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in
  `.env` (see `.env.example`), the site uses fallback content and the blog has no posts.
- Vercel deploys `main`, so check layout changes in a browser before merging.
