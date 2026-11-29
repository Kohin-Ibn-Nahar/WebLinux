# WebLinux — Browser-Based Linux Simulator

## About the Project

WebLinux is a browser-based Linux simulator designed to help users learn and practice basic Linux commands in a simple and interactive environment.

The main goal of this project is to provide users with a Linux-like experience directly from their web browser without requiring them to install Linux or use a real command-line environment.

Users can execute supported Linux-style commands, manage virtual files and directories, explore file permissions, and interact with simulated system processes.

WebLinux does not execute commands on a real operating system. Instead, it uses a custom command parser and a predefined command registry to process supported commands safely. All user files, command history, and related data are stored in a database.

## Key Features

- **User Authentication:** Secure user registration, login, and logout.
- **Interactive Terminal:** Execute supported Linux-style commands through a terminal interface.
- **Virtual File System:** Create, view, edit, rename, copy, move, and delete files and directories.
- **File Explorer:** Browse and manage virtual files through a graphical interface.
- **Text Editor:** Create and edit text files directly from the browser.
- **File Permissions:** Simulate Linux-style file permission management using commands such as `chmod`.
- **Process Management:** Start, view, and terminate simulated processes.
- **Command History:** View previously executed terminal commands.
- **User Profile:** Manage basic account information.
- **Admin Dashboard:** View registered users and account statistics.

## Technologies Used

### Frontend
- React.js
- Vite
- Tailwind CSS
- React Router
- xterm.js
- Axios
- Lucide React

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- bcrypt

### Deployment & Tools
- GitHub — Source code management
- GitHub Actions — Continuous Integration (CI)
- Vercel — Frontend hosting
- Render — Backend hosting
- MongoDB Atlas — Cloud database

## Project Architecture

WebLinux follows a client-server architecture.

- **Frontend:** Provides the user interface, terminal, file explorer, text editor, and dashboard.
- **Backend:** Handles authentication, API requests, command execution, virtual file operations, and process management.
- **Database:** Stores user accounts, virtual file system data, command history, and other application data.

The frontend communicates with the backend through REST APIs, while the backend uses MongoDB to store and retrieve application data.

## Project Structure

```text
WebLinux/
│
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   └── services/
│   └── package.json
│
├── server/
│   ├── config/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── os-engine/
│   └── server.js
│
├── .github/
│   └── workflows/
│
└── README.md
```

### Important Backend Components

- `os-engine/` — Contains the command parser, command registry, executor, path resolver, and simulated process manager.
- `services/fsService.js` — Manages the virtual file system used by the terminal, file explorer, and text editor.
- `routes/` — Contains REST API endpoints for authentication, terminal operations, files, processes, and user management.
- `models/` — Defines MongoDB database schemas.
- `middleware/` — Handles authentication, authorization, CSRF protection, and error handling.
- `config/` — Contains database configuration.

## Security Implementation

Security is an important part of WebLinux. The application uses several measures to protect user accounts and data.

- **Password Hashing:** Passwords are hashed using bcrypt before being stored in the database.
- **JWT Authentication:** JSON Web Tokens are used for user authentication.
- **HttpOnly Cookies:** Authentication tokens are stored in HttpOnly cookies to prevent direct JavaScript access.
- **User Data Isolation:** Database queries are filtered by the authenticated user's ID to prevent users from accessing other users' data.
- **Admin Authorization:** Administrative API routes are protected by role-based authorization.
- **CSRF Protection:** Write requests require the `X-Requested-With: weblinux` header.
- **Helmet:** Adds security-related HTTP headers.
- **CORS:** Restricts cross-origin requests to the configured frontend origin.
- **Rate Limiting:** Helps protect sensitive authentication endpoints from excessive requests.
- **Input Restrictions:** Terminal commands are processed through a custom parser and predefined command registry instead of a real shell.
- **Path Validation:** Directory traversal attempts using `..` are restricted within the user's virtual file system.
- **Request Size Limit:** JSON request bodies are limited to 200 KB.
- **Error Handling:** Internal server errors are not exposed directly to clients.

In production, authentication cookies use `SameSite=None` and `Secure` because the frontend and backend are hosted on separate domains.

## API Endpoints

The backend provides REST API endpoints for the application's main features.

All endpoints use JSON responses. Protected endpoints require valid authentication.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new account |
| POST | `/api/auth/login` | Authenticate a user |
| POST | `/api/auth/logout` | Log out the current user |
| GET | `/api/auth/me` | Get current user information |
| POST | `/api/terminal/execute` | Execute a supported terminal command |
| GET | `/api/terminal/history` | Retrieve command history |
| GET | `/api/files?path=/home/me` | List files in a directory |
| POST | `/api/files` | Create a file or directory |
| GET | `/api/files/:id` | Open a file |
| PUT | `/api/files/:id` | Update file content |
| DELETE | `/api/files/:id` | Delete a file |
| PATCH | `/api/files/:id/rename` | Rename a file |
| PATCH | `/api/files/:id/permissions` | Update file permissions |
| POST | `/api/files/move` | Move a file |
| POST | `/api/files/copy` | Copy a file |
| GET/POST | `/api/processes` | View or create simulated processes |
| GET/DELETE | `/api/processes/:pid` | View or terminate a process |
| GET/PUT | `/api/users/me` | View or update profile information |
| GET | `/api/admin/stats` | Retrieve admin dashboard statistics |
| GET | `/api/admin/users` | Retrieve registered users |

## Running the Project Locally

The project can be run locally using Node.js and MongoDB Atlas.

### Prerequisites

- Node.js and npm
- A MongoDB Atlas account
- Git

### Backend Setup

1. Navigate to the server directory:

```bash
cd server
```

2. Create a `.env` file using `.env.example` as a reference.

3. Configure the following environment variables:

```env
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
CLIENT_ORIGIN=http://localhost:5173
```

4. Install dependencies:

```bash
npm install
```

5. Start the backend server:

```bash
npm run dev
```

The backend API will run at:

`http://localhost:5000`

### Frontend Setup

1. Open another terminal and navigate to the client directory:

```bash
cd client
```

2. Install dependencies:

```bash
npm install
```

3. Start the frontend development server:

```bash
npm run dev
```

The frontend will be available at:

`http://localhost:5173`

During development, Vite proxies API requests to the backend server.

## Testing

The project includes automated backend tests and frontend build checks through GitHub Actions.

The backend tests can be executed using:

```bash
npm test
```

A manual testing process can also be used to verify the main features:

1. Register a new account and log in.
2. Execute commands such as `pwd`, `ls`, `mkdir`, `touch`, and `cat`.
3. Create a file from the terminal and verify that it appears in the File Explorer.
4. Edit a file using the text editor and check whether the updated content is available in the terminal.
5. Test file permissions using `chmod`.
6. Start and manage simulated processes using `ps`, `top`, and `kill`.
7. Register another account and verify that user data remains isolated.
8. Test the Admin Dashboard using an authorized admin account.

## Deployment

WebLinux is deployed using cloud hosting services.

| Service | Platform | Purpose |
|---|---|---|
| Frontend | Vercel | Hosts the React application |
| Backend | Render | Hosts the Node.js and Express API |
| Database | MongoDB Atlas | Stores application data |
| Source Code | GitHub | Stores and manages project code |
| CI | GitHub Actions | Runs automated checks |

The frontend communicates with the deployed backend through the `VITE_API_URL` environment variable.

The backend uses the following environment variables:

- `MONGODB_URI` — MongoDB connection string.
- `JWT_SECRET` — Secret used for JWT signing.
- `CLIENT_ORIGIN` — Allowed frontend origin.
- `NODE_ENV` — Application environment.

The production frontend and backend use HTTPS. Since they run on different domains, some browsers may restrict third-party cookies. This can affect login persistence depending on browser privacy settings.

**Live Website:** https://weblinux.vercel.app

## Limitations

WebLinux is an educational simulator, not a complete Linux operating system.

Some limitations include:

- Only predefined and supported Linux-style commands are available.
- Real shell execution, shell scripts, pipes, `;`, `&&`, and `$()` are not supported.
- File permissions are simulated using owner permission bits; group and other permission values are stored, but each virtual file has a single owner.
- Processes, CPU usage, and memory usage are simulated.
- The system date and `uname` output are simulated.
- Maximum file size is 100 KB.
- Database operations do not use multi-document transactions, so an interrupted operation may leave partially completed changes.

## Project Purpose

WebLinux was developed as an educational project to demonstrate how a browser-based application can simulate basic Linux functionality using modern web technologies.

It combines frontend development, backend API design, database management, authentication, security, and cloud deployment in one application.

The project provides a practical environment for understanding both basic Linux concepts and full-stack web application development.
