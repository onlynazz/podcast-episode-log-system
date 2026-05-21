# Podcast Episode Log System - Full Documentation

## 1. Project Overview
The Podcast Episode Log System is a full-stack web application designed to manage, organize, and archive podcast episodes. It features a secure authentication system, a role-based access control (RBAC) dashboard, and a premium "Glassmorphism" user interface.

## 2. Technology Stack
- **Frontend**: React.js, Vite, Tailwind CSS, Lucide Icons.
- **Backend**: Haskell, Servant (REST API Framework), Persistent (ORM).
- **Database**: SQLite3.
- **Authentication**: JWT (JSON Web Tokens) with SHA-256 password hashing.

## 3. System Architecture & Modularity
The system follows a highly decoupled, modular API-First architecture:
- **Backend Modularity (Haskell)**:
  - `Schema.hs`: Defines the database structure and data models.
  - `Api.hs`: Defines the REST API endpoints and routing blueprint.
  - `Handlers.hs`: Contains the core business logic (Sub-programs/Functions) such as user authentication and data processing.
  - `Main.hs`: The entry point that initializes the server and connects all modules.
- **Frontend Modularity (React)**:
  - Component-based architecture isolating the UI (`Auth.jsx`, `Dashboard.jsx`).
  - State management is centralized in `AuthContext.jsx` for global access to user sessions.
  - API communication is abstracted into a dedicated `api.js` client.

## 4. Data Structure Implementation
- **Database (SQLite & Haskell Records)**: The system utilizes strongly-typed Haskell Records for entities like `User` and `Episode`. These records are mapped to relational SQLite database tables using the `Persistent` framework.
- **Data Transport (JSON)**: Data is serialized and deserialized between the frontend and backend using flat JSON objects (via custom `Aeson` instances).
- **Frontend Storage**: Data is maintained in memory using React state (e.g., an Array of Objects for the episodes list).

## 5. Core Algorithms
- **Pagination Algorithm**: Limits the number of records retrieved at once to optimize performance. Formula: `offset = (page - 1) * limit`.
- **Search & Filtering Algorithm**: Uses substring matching (`isInfixOf`) to filter episode records in real-time based on the title.
- **Cryptographic Hashing Algorithm**: Secures user passwords by hashing them with `SHA-256` before storing them in the database.

## 6. Error & Exception Handling
- **Backend Trapping**: Logical exceptions are caught and handled by explicitly returning proper HTTP status codes (e.g., `401 Unauthorized` for bad logins, `404 Not Found` for missing resources) using `throwError`. Null-reference crashes are prevented using Haskell's `Maybe` monad type.
- **Frontend Trapping**: All network requests are wrapped in `try...catch...finally` blocks. If an error is caught, the application extracts the error message from the backend response and safely displays a user-friendly notification in the UI without crashing.

## 7. API Reference
### Authentication
- `POST /api/auth/signup`: Registers a new user. Expects JSON `{email, password, name, role}`.
- `POST /api/auth/login`: Authenticates a user. Expects JSON `{loginEmail, loginPassword}`. Returns a JWT token.

### Episodes
- `GET /api/episodes?page=1&search=...`: Retrieves a paginated list of episodes.
- `POST /api/episodes`: Creates a new episode. (Requires Admin Token).
- `PUT /api/episodes/:id`: Updates an existing episode. (Requires Admin Token).
- `DELETE /api/episodes/:id`: Deletes an episode. (Requires Admin Token).

## 8. Setup & Installation Guide

### Prerequisites
- Node.js (for the frontend)
- Haskell Stack (for the backend)
- SQLite3

### Running the Backend
1. Open a terminal and navigate to the backend folder: `cd backend-server`
2. Run the server: `stack exec backend-server-exe`
   *(The server will start on port 8080 and automatically create/migrate the `podcast.db` database).*

### Running the Frontend
1. Open a new terminal and navigate to the frontend folder: `cd frontend`
2. Install dependencies: `npm install`
3. Start the development server: `npm run dev`
   *(The application will be accessible at http://localhost:5173).*
