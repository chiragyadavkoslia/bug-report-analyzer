# Bug Tracking System (Mini Jira)

A full-stack, enterprise-grade Bug Tracking System (Mini Jira) designed for collaborative team workspaces. The application features a Java Spring Boot REST backend, a SQL database schema (with instant H2 in-memory local testing or MySQL support), and a React (Vite) frontend styled with custom glassmorphic aesthetics.

---

## Project Structure

The project is saved at `C:\Users\HP\OneDrive\Desktop\bug-tracker` with the following structure:
```
bug-tracker/
│
├── backend/                              # Java Spring Boot Backend (Maven)
│   ├── src/main/java/com/bugtracker/
│   │   ├── config/                       # Web Security, CORS, Startup Runner
│   │   ├── controller/                   # REST APIs Controllers
│   │   ├── dto/                          # Data Transfer Objects (Requests/Responses)
│   │   ├── entity/                       # JPA Entity Models & Enums
│   │   ├── exception/                    # Global Exception Handler & Custom Errors
│   │   ├── repository/                   # Spring Data JPA Repositories
│   │   └── security/                     # Spring Security & JWT Filters
│   └── src/main/resources/
│       ├── application.properties        # Main properties configuration
│       ├── application-dev.properties    # H2 In-Memory profile settings
│       ├── application-mysql.properties  # MySQL database profile settings
│       └── schema.sql                    # SQL DDL Database Schema
│
└── frontend/                             # React SPA Frontend (Vite)
    ├── src/
    │   ├── assets/                       # Custom styles (index.css)
    │   ├── components/                   # Navigation Sidebar
    │   ├── context/                      # Session Auth Context (JWT store & Theme toggle)
    │   ├── pages/                        # Screen Views (Dashboard, Bugs, Details, Profile)
    │   └── services/                     # Axios Client Config & Endpoints
    └── vite.config.js
```

---

## Database Configuration

We support a **dual-database setup**:

### 1. In-Memory H2 Database (Default)
By default, the backend runs with the `dev` profile using H2.
*   No database setup is required. The database schema and demo data are initialized in memory on startup.
*   **H2 Console**: Access the console at `http://localhost:8080/h2-console` with username `sa` and password `password`.

### 2. MySQL Database
To use a production MySQL database:
1. Create a database named `bug_tracker_db` in MySQL.
2. In `backend/src/main/resources/application.properties`, change the active profile:
    ```properties
    spring.profiles.active=mysql
    ```
3. Open `backend/src/main/resources/application-mysql.properties` and verify your MySQL username and password:
    ```properties
    spring.datasource.username=your_mysql_username
    spring.datasource.password=your_mysql_password
    ```

---

## Step-by-Step Run Guide

### 1. Run the Spring Boot Backend
Ensure you have Java 25 and Maven installed, then execute:
```bash
cd backend
mvn spring-boot:run
```
The backend server will run on `http://localhost:8080`.

### 2. Run the React Frontend
Ensure you have Node.js installed, then execute:
```bash
cd frontend
npm install
npm run dev
```
The frontend dev server will launch on `http://localhost:5173`.

---

## Demo Credentials

The application seeds initial users on startup. You can log in using any of the following accounts:

| Role | Username | Password | Full Name |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin` | `admin123` | System Administrator |
| **Developer** | `developer` | `dev123` | John Developer |
| **Tester** | `tester` | `test123` | Jane Tester |

---

## API Documentation

All endpoints (except auth routes) require a JWT bearer token attached to the `Authorization` header in the format `Bearer <token>`.

### Authentication & Profiles
*   `POST /api/auth/login`: Authenticate and obtain JWT.
*   `POST /api/auth/register`: Create a new user account.
*   `PUT /api/auth/profile`: Update user profile details (requires authentication).
*   `GET /api/auth/me`: Fetch authenticated user profile.
*   `GET /api/auth/users`: List all active users.
*   `GET /api/auth/users/role/{role}`: List users of a specific role (e.g. `developer`).

### Bug Management
*   `POST /api/bugs`: Report/Create a new bug.
*   `PUT /api/bugs/{id}`: Edit details of a bug.
*   `GET /api/bugs`: Retrieve list of bugs with optional search and filters.
    *   Query parameters: `title`, `status`, `priority`, `assigneeId`, `sortBy` (e.g., `updatedDateDesc`, `dueDateAsc`).
*   `GET /api/bugs/{id}`: Retrieve detailed view of a bug.
*   `DELETE /api/bugs/{id}`: Delete bug (Admin/Tester/Reporter only).
*   `PUT /api/bugs/{id}/assign`: Assign bug to a developer.
*   `PUT /api/bugs/{id}/status`: Shift bug lifecycle status.
*   `POST /api/bugs/{id}/attachment`: Upload screenshot attachment.
*   `GET /api/bugs/{id}/activity`: Retrieve audit history for a bug.

### Dashboard & Metrics
*   `GET /api/dashboard/stats`: Retrieve counts, priority breakdowns, status statistics, and recent activity log.
*   `GET /api/bugs/export/excel`: Download Excel report of all issues.
*   `GET /api/bugs/export/pdf`: Download PDF report of all issues.

### Comments & Alerts
*   `POST /api/comments/bug/{bugId}`: Add comment to a bug.
*   `GET /api/comments/bug/{bugId}`: Fetch comment thread.
*   `DELETE /api/comments/{id}`: Delete comment (Comment owner or Admin only).
*   `GET /api/notifications`: Get list of user notification alerts.
*   `PUT /api/notifications/{id}/read`: Mark notification as read.
*   `PUT /api/notifications/read-all`: Mark all alerts read.
"# bug-report-analyzer" 
