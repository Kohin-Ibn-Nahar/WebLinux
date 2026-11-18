# WebLinux (backend, phase 1)

A browser-based Linux **simulator** for learning. Nothing the user types ever reaches a real shell: commands go through a
custom parser and a whitelist registry (`server/os-engine/`), and files/processes are rows in MongoDB.

## Run locally
1. Create a free MongoDB Atlas cluster and copy its connection string.
2. `cd server && cp .env.example .env` and fill in `MONGODB_URI` and a long random `JWT_SECRET`.
3. `npm install && npm run dev` (API on http://localhost:5000). `npm test` runs the parser/path tests.

## Structure
- `os-engine/` parser, command registry (whitelist), executor, path resolver, simulated process manager
- `services/fsService.js` the single virtual file system used by terminal, explorer and editor
- `routes/` REST endpoints, `models/` Mongoose schemas, `middleware/` auth, CSRF header, error handler

## Security choices
bcrypt password hashes; JWT in an httpOnly cookie (not readable by JS); every query filtered by the token's user id;
CSRF header `X-Requested-With: weblinux` required on writes; helmet, CORS allow-list, 200kb body limit, rate limits;
`..` can never leave the user's virtual `/`; internal errors are hidden from clients.
For Vercel + Render (different domains) the cookie is `SameSite=None; Secure` in production.

## API (all JSON, all except register/login need the cookie)
| Method | Path | Purpose |
|---|---|---|
| POST | /api/auth/register, /login, /logout | `{username,email,password,confirmPassword}` / `{email,password}` |
| GET | /api/auth/me | current user |
| POST | /api/terminal/execute | `{command}` -> `{output,status,clear,cwd,openFile}` |
| GET | /api/terminal/history | last 200 commands |
| GET | /api/files?path=/home/me | list a folder |
| POST | /api/files | `{path,type:'file'|'directory',content?}` |
| GET/PUT/DELETE | /api/files/:id | open / save / delete (folders must be empty) |
| PATCH | /api/files/:id/rename, /permissions | `{name}` / `{mode:'644'}` |
| POST | /api/files/move, /copy | `{from,to}` |
| GET/POST/DELETE | /api/processes, /api/processes/:pid | simulated processes |
| GET/PUT | /api/users/me | profile (email only) |

## Quick test with curl (after the server runs)
```
H='X-Requested-With: weblinux'
curl -c j -H "$H" -H 'Content-Type: application/json' -d '{"username":"kohin","email":"k@x.com","password":"password1","confirmPassword":"password1"}' localhost:5000/api/auth/register
curl -c j -H "$H" -H 'Content-Type: application/json' -d '{"email":"k@x.com","password":"password1"}' localhost:5000/api/auth/login
curl -b j -H "$H" -H 'Content-Type: application/json' -d '{"command":"echo \"Hello\" > a.txt"}' localhost:5000/api/terminal/execute
curl -b j -H "$H" -H 'Content-Type: application/json' -d '{"command":"cat a.txt"}' localhost:5000/api/terminal/execute
```

## Known limitations
Single owner per file (permissions use the owner bits; group/other are stored but one user owns everything).
No transactions (Atlas free tier works without them; a crash mid-move could leave one half-done change).
No pipes, `;`, `&&`, `$()` or scripts by design. Max file size 100 KB.

---

# Frontend (phase 2)

React + Vite + Tailwind + React Router + xterm.js + Lucide + Axios, in `client/`.

## Run everything locally
```
# terminal 1
cd server && cp .env.example .env   # fill MONGODB_URI and JWT_SECRET
npm install && npm run dev          # http://localhost:5000
# terminal 2
cd client && npm install && npm run dev   # http://localhost:5173
```
Vite proxies `/api` to the backend in development, so the login cookie works without extra setup.
Set `CLIENT_ORIGIN=http://localhost:5173` in `server/.env`.

## Pages
Landing, Register, Login, Dashboard, Terminal (xterm.js), Files (File Explorer + plain text Editor), Processes, History, Profile.
The terminal command `nano file` opens that file in the Files page editor.
The editor is a plain `<textarea>`: no syntax colours, no line numbers, no code execution.

## Manual test checklist
1. Register, then log in. Registering the same email or username again shows an error.
2. Terminal: `pwd`, `mkdir test`, `cd test`, `touch hello.txt`, `echo "Hello" > hello.txt`, `cat hello.txt`, `ls -l`.
3. Open Files: `hello.txt` is there. Open it, change text, Save. Back in the terminal, `cat hello.txt` shows the new text.
4. Create a file in Files, then run `ls` in the terminal: it appears.
5. `chmod 444 hello.txt`, then `echo x >> hello.txt` fails with Permission denied. `ls -l` shows `-r--r--r--`.
6. `run calculator`, `ps`, `top`, `kill 1001`. The Processes page shows the same processes.
7. Register a second user: they cannot see the first user's files, processes or history.
8. Editor: edit without saving, then Close. A warning appears. Try Save As with an existing name: it asks before overwriting.

## Deployment (free tiers; limits can change, check each provider)
1. **MongoDB Atlas**: free cluster, add a database user, allow the backend's IP (or 0.0.0.0/0 while learning), copy the connection string.
2. **Backend on Render**: new Web Service from your GitHub repo, root directory `server`, build `npm install`, start `npm start`.
   Environment variables: `MONGODB_URI`, `JWT_SECRET`, `NODE_ENV=production`, `CLIENT_ORIGIN=https://your-app.vercel.app`.
   Free Render services sleep when idle, so the first request can take a while.
3. **Frontend on Vercel**: import the repo, root directory `client`, framework Vite, env var `VITE_API_URL=https://your-api.onrender.com`.
   `vercel.json` makes page refreshes on `/app/...` routes work.
4. In production the cookie is `SameSite=None; Secure`, which needs HTTPS (both hosts provide it).
   Some browsers block third-party cookies across different domains. If login does not stick, put both on one custom domain.

## Simulated vs real
Real: accounts, password hashing, login, database, REST API, saved files and history.
Simulated: the Linux shell, file permissions, processes, CPU and memory numbers, the system date/uname text.
