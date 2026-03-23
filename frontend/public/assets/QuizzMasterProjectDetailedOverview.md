# QuizzMaster -- Project Detailed Overview

This document contains everything required to build the QuizzMaster Online Quiz Platform from scratch -- architecture decisions, data models, API contracts, frontend structure, testing strategy, and deployment instructions.

---

## Table of Contents

1. [Project Summary](#1-project-summary)
2. [Technology Stack](#2-technology-stack)
3. [Monorepo Structure](#3-monorepo-structure)
4. [Database Design](#4-database-design)
5. [Backend -- FastAPI](#5-backend--fastapi)
   - 5.1 [Environment & Configuration](#51-environment--configuration)
   - 5.2 [SQLAlchemy Models](#52-sqlalchemy-models)
   - 5.3 [Pydantic Schemas](#53-pydantic-schemas)
   - 5.4 [Authentication & Security](#54-authentication--security)
   - 5.5 [API Endpoints Reference](#55-api-endpoints-reference)
   - 5.6 [Grading Service](#56-grading-service)
   - 5.7 [Analytics Service](#57-analytics-service)
   - 5.8 [File Structure](#58-backend-file-structure)
6. [Frontend -- Next.js](#6-frontend--nextjs)
   - 6.1 [App Router Structure](#61-app-router-structure)
   - 6.2 [Pages & Components](#62-pages--components)
   - 6.3 [API Client Layer](#63-api-client-layer)
   - 6.4 [Auth Context](#64-auth-context)
   - 6.5 [Environment Variables](#65-environment-variables)
7. [Testing Strategy](#7-testing-strategy)
8. [Sequence Diagrams](#8-sequence-diagrams)
9. [Local Development Setup](#9-local-development-setup)
10. [Docker Setup](#10-docker-setup)
11. [Deployment Guide](#11-deployment-guide)
12. [Design Decisions & Tradeoffs](#12-design-decisions--tradeoffs)
13. [GitHub Workflow](#13-github-workflow)

---

## 1. Project Summary

QuizzMaster is a full-stack web application that allows:

- **Instructors** to create and manage quizzes, add questions (multiple choice, true/false, short answer), publish quizzes, view submissions, and access detailed analytics.
- **Students** to browse published quizzes, take quizzes, receive instant graded results, and track their personal performance over time.

**Assessment context:** This project was built as a technical assessment. The backend is the primary focus. The frontend must be functional but does not need to be highly polished.

---

## 2. Technology Stack

| Layer | Technology | Rationale |
|---|---|---|
| Backend | Python 3.11 + FastAPI 0.111 | Specified by assessment; async-ready, automatic OpenAPI docs |
| ORM | SQLAlchemy 2.0 | Mature, expressive, works with multiple databases |
| Database (dev) | SQLite | Zero-config for local development |
| Database (prod) | PostgreSQL | Robust, free tier on Render/Supabase |
| Migrations | Alembic | Standard SQLAlchemy migration tool |
| Auth | JWT via python-jose + passlib/bcrypt | Stateless, scalable, role-based |
| Frontend | Next.js 14 (App Router) + TypeScript | User preference; SSR-capable, strong ecosystem |
| Styling | Tailwind CSS | Utility-first, fast to prototype |
| HTTP Client | Axios (frontend) | Interceptor support for auth headers |
| Testing | pytest + pytest-cov | Industry standard for Python; coverage enforced at 80% |
| Containerisation | Docker + docker-compose | Reproducible environments |
| Backend Hosting | Render (free tier) | Supports Python, free PostgreSQL add-on |
| Frontend Hosting | Vercel (free tier) | Native Next.js support |

---

## 3. Monorepo Structure

```
quizzmaster/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py                  # FastAPI app entry point
│   │   ├── database.py              # SQLAlchemy engine + session
│   │   ├── models.py                # ORM models
│   │   ├── schemas.py               # Pydantic schemas
│   │   ├── core/
│   │   │   ├── config.py            # pydantic-settings config
│   │   │   ├── security.py          # JWT + bcrypt helpers
│   │   │   └── dependencies.py      # FastAPI dependency injectors
│   │   ├── routers/
│   │   │   ├── auth.py              # /api/v1/auth/*
│   │   │   ├── quizzes.py           # /api/v1/quizzes/*
│   │   │   ├── submissions.py       # /api/v1/submissions/*
│   │   │   └── analytics.py        # /api/v1/analytics/*
│   │   └── services/
│   │       ├── grading.py           # Auto-grading logic
│   │       └── analytics.py        # Score aggregation
│   ├── tests/
│   │   ├── conftest.py              # Fixtures
│   │   ├── test_auth.py
│   │   ├── test_quizzes.py
│   │   ├── test_submissions.py
│   │   ├── test_analytics.py
│   │   └── test_grading.py          # Pure unit tests for grading service
│   ├── alembic/                     # Database migration scripts
│   ├── alembic.ini
│   ├── requirements.txt
│   ├── Dockerfile
│   ├── pytest.ini
│   └── .env.example
├── frontend/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx                 # Landing / quiz list
│   │   ├── auth/
│   │   │   ├── login/page.tsx
│   │   │   └── register/page.tsx
│   │   ├── dashboard/
│   │   │   └── page.tsx             # Instructor dashboard
│   │   ├── quizzes/
│   │   │   ├── [id]/page.tsx        # Take a quiz (student)
│   │   │   ├── [id]/results/page.tsx
│   │   │   ├── create/page.tsx      # Create quiz (instructor)
│   │   │   └── [id]/edit/page.tsx
│   │   └── analytics/
│   │       ├── page.tsx             # Personal analytics (student)
│   │       └── quiz/[id]/page.tsx   # Quiz analytics (instructor)
│   ├── components/
│   │   ├── Navbar.tsx
│   │   ├── QuizCard.tsx
│   │   ├── QuestionEditor.tsx
│   │   └── AnswerForm.tsx
│   ├── lib/
│   │   ├── api.ts                   # Axios instance
│   │   ├── auth.ts                  # Auth API calls
│   │   ├── quizzes.ts               # Quiz API calls
│   │   └── types.ts                 # TypeScript interfaces
│   ├── context/
│   │   └── AuthContext.tsx
│   ├── public/
│   ├── .env.local.example
│   ├── next.config.js
│   ├── tailwind.config.js
│   ├── tsconfig.json
│   └── package.json
├── docker-compose.yml
└── README.md
```

---

## 4. Database Design

### Entity Relationship Overview

```
User (1) ──── (many) Quiz
User (1) ──── (many) Submission
Quiz (1) ──── (many) Question
Quiz (1) ──── (many) Submission
Submission (1) ──── (many) Answer
Question (1) ──── (many) Answer
```

### Table Definitions

#### users
| Column | Type | Constraints |
|---|---|---|
| id | INTEGER | PK, auto-increment |
| email | VARCHAR | UNIQUE, NOT NULL, indexed |
| username | VARCHAR | UNIQUE, NOT NULL, indexed |
| hashed_password | VARCHAR | NOT NULL |
| role | VARCHAR | NOT NULL -- `"instructor"` or `"student"` |
| is_active | BOOLEAN | DEFAULT true |
| created_at | DATETIME | DEFAULT utcnow |

#### quizzes
| Column | Type | Constraints |
|---|---|---|
| id | INTEGER | PK |
| title | VARCHAR | NOT NULL |
| description | TEXT | DEFAULT `""` |
| instructor_id | INTEGER | FK → users.id |
| is_published | BOOLEAN | DEFAULT false |
| time_limit_minutes | INTEGER | NULLABLE (null = no limit) |
| created_at | DATETIME | DEFAULT utcnow |
| updated_at | DATETIME | DEFAULT utcnow, onupdate utcnow |

#### questions
| Column | Type | Constraints |
|---|---|---|
| id | INTEGER | PK |
| quiz_id | INTEGER | FK → quizzes.id |
| text | TEXT | NOT NULL |
| question_type | VARCHAR | `"multiple_choice"`, `"true_false"`, `"short_answer"` |
| points | FLOAT | DEFAULT 1.0 |
| order | INTEGER | DEFAULT 0 |
| options | JSON | See option format below |

**Option JSON formats:**

```json
// multiple_choice / true_false
[
  { "id": "a", "text": "Option text", "is_correct": false },
  { "id": "b", "text": "Correct option", "is_correct": true }
]

// short_answer (accepted answers list)
[
  { "text": "Paris" },
  { "text": "paris" }
]
```

#### submissions
| Column | Type | Constraints |
|---|---|---|
| id | INTEGER | PK |
| quiz_id | INTEGER | FK → quizzes.id |
| student_id | INTEGER | FK → users.id |
| score | FLOAT | NULLABLE until graded |
| max_score | FLOAT | NULLABLE until graded |
| percentage | FLOAT | NULLABLE until graded |
| submitted_at | DATETIME | DEFAULT utcnow |
| graded_at | DATETIME | NULLABLE |

#### answers
| Column | Type | Constraints |
|---|---|---|
| id | INTEGER | PK |
| submission_id | INTEGER | FK → submissions.id |
| question_id | INTEGER | FK → questions.id |
| answer_value | TEXT | NULLABLE |
| is_correct | BOOLEAN | NULLABLE until graded |
| points_awarded | FLOAT | NULLABLE until graded |

---

## 5. Backend -- FastAPI

### 5.1 Environment & Configuration

File: `backend/app/core/config.py`

Uses `pydantic-settings` to load all config from environment variables or a `.env` file.

```python
class Settings(BaseSettings):
    APP_NAME: str = "Online Quiz Platform"
    DEBUG: bool = False
    API_V1_PREFIX: str = "/api/v1"
    SECRET_KEY: str  # REQUIRED -- long random string
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440  # 24 hours
    DATABASE_URL: str = "sqlite:///./quiz_platform.db"
    CORS_ORIGINS: List[str] = ["http://localhost:3000"]

    class Config:
        env_file = ".env"
```

**`.env.example`:**
```env
SECRET_KEY=change-me-to-a-long-random-string
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=1440
DATABASE_URL=sqlite:///./quiz_platform.db
CORS_ORIGINS=["http://localhost:3000","https://your-frontend.vercel.app"]
DEBUG=false
```

### 5.2 SQLAlchemy Models

File: `backend/app/models.py`

All models inherit from `Base = declarative_base()`. Relationships use `cascade="all, delete-orphan"` so deleting a quiz removes all its questions and submissions.

Key model notes:
- `User.role` is a plain string column (`"instructor"` | `"student"`). Validation enforced at schema level.
- `Question.options` uses SQLAlchemy's `JSON` column type for flexibility across question types.
- `Submission.score` is null until `grade_submission()` runs.

### 5.3 Pydantic Schemas

File: `backend/app/schemas.py`

All schemas use `model_config = ConfigDict(from_attributes=True)` (Pydantic v2) to allow ORM-to-schema conversion.

**Key schema pairs:**

| Request Schema | Response Schema | Notes |
|---|---|---|
| `UserCreate` | `UserOut` | Password never returned |
| `QuizCreate` | `QuizOut` | Includes nested questions |
| `QuizUpdate` | `QuizOut` | All fields optional |
| `QuestionCreate` | `QuestionOut` | Full options including `is_correct` |
| -- | `QuestionOutStudent` | `is_correct` stripped |
| `SubmissionCreate` | `SubmissionOut` | Includes graded answers |
| -- | `QuizAnalytics` | Instructor-only |
| -- | `StudentAnalytics` | Personal stats |

**`QuestionOutStudent`** is served to students during quiz-taking. The router strips `is_correct` from each option dict before returning so students cannot see correct answers in the API response.

### 5.4 Authentication & Security

Files: `backend/app/core/security.py`, `backend/app/core/dependencies.py`

**Password hashing:** bcrypt via `passlib`.

**JWT flow:**
1. Client calls `POST /api/v1/auth/login` with form data (`username`, `password`).
2. Server verifies password, creates JWT with payload `{"sub": str(user_id), "role": user_role, "exp": ...}`.
3. Client stores token (localStorage or httpOnly cookie) and sends it as `Authorization: Bearer <token>` on subsequent requests.
4. `get_current_user` dependency decodes the token, looks up the user in the DB, and raises 401 if invalid.

**Role guards (FastAPI dependencies):**

```python
def get_current_instructor(current_user = Depends(get_current_user)):
    if current_user.role != "instructor":
        raise HTTPException(403, "Instructor access required")
    return current_user

def get_current_student(current_user = Depends(get_current_user)):
    if current_user.role != "student":
        raise HTTPException(403, "Student access required")
    return current_user
```

These are used as dependencies on route handlers to enforce role-based access control.

### 5.5 API Endpoints Reference

All endpoints are prefixed with `/api/v1`.

#### Auth (`/auth`)

| Method | Path | Auth | Role | Description |
|---|---|---|---|---|
| POST | `/auth/register` | None | Any | Register new user |
| POST | `/auth/login` | None | Any | Login, returns JWT |
| GET | `/auth/me` | JWT | Any | Get current user |

**POST /auth/register -- Request body:**
```json
{
  "email": "user@example.com",
  "username": "myusername",
  "password": "securepassword",
  "role": "instructor"
}
```

**POST /auth/login -- Form data (OAuth2 format):**
```
username=myusername&password=securepassword
```

**Response:**
```json
{ "access_token": "<jwt>", "token_type": "bearer" }
```

---

#### Quizzes (`/quizzes`) -- Instructor

| Method | Path | Auth | Role | Description |
|---|---|---|---|---|
| POST | `/quizzes/` | JWT | Instructor | Create quiz |
| GET | `/quizzes/my` | JWT | Instructor | List own quizzes |
| GET | `/quizzes/{id}` | JWT | Instructor | Get quiz with answers |
| PUT | `/quizzes/{id}` | JWT | Instructor | Update quiz metadata |
| DELETE | `/quizzes/{id}` | JWT | Instructor | Delete quiz |
| POST | `/quizzes/{id}/questions` | JWT | Instructor | Add question |
| PUT | `/quizzes/{id}/questions/{qid}` | JWT | Instructor | Update question |
| DELETE | `/quizzes/{id}/questions/{qid}` | JWT | Instructor | Delete question |

#### Quizzes (`/quizzes`) -- Student / All Authenticated

| Method | Path | Auth | Role | Description |
|---|---|---|---|---|
| GET | `/quizzes/published` | JWT | Any | List published quizzes |
| GET | `/quizzes/published/{id}` | JWT | Any | Get quiz (answers stripped) |

**POST /quizzes/ -- Request body:**
```json
{
  "title": "Python Basics Quiz",
  "description": "Test your Python knowledge",
  "time_limit_minutes": 30
}
```

**POST /quizzes/{id}/questions -- Request body:**
```json
{
  "text": "What does `len()` return?",
  "question_type": "multiple_choice",
  "points": 2.0,
  "order": 0,
  "options": [
    { "id": "a", "text": "The last element", "is_correct": false },
    { "id": "b", "text": "The number of items", "is_correct": true },
    { "id": "c", "text": "The first element", "is_correct": false }
  ]
}
```

---

#### Submissions (`/submissions`)

| Method | Path | Auth | Role | Description |
|---|---|---|---|---|
| POST | `/submissions/quiz/{id}` | JWT | Any | Submit quiz answers |
| GET | `/submissions/my` | JWT | Any | List own submissions |
| GET | `/submissions/my/{id}` | JWT | Any | Get specific submission |
| GET | `/submissions/quiz/{id}` | JWT | Instructor | All submissions for a quiz |

**POST /submissions/quiz/{id} -- Request body:**
```json
{
  "answers": [
    { "question_id": 1, "answer_value": "b" },
    { "question_id": 2, "answer_value": "true" },
    { "question_id": 3, "answer_value": "Paris" }
  ]
}
```

**Rules:**
- A student may only submit a quiz once (409 on duplicate).
- The quiz must be published (404 otherwise).
- Auto-grading runs immediately before the response is returned.

---

#### Analytics (`/analytics`)

| Method | Path | Auth | Role | Description |
|---|---|---|---|---|
| GET | `/analytics/quiz/{id}` | JWT | Instructor | Full quiz analytics |
| GET | `/analytics/me` | JWT | Any | Personal performance stats |

**Quiz analytics response:**
```json
{
  "quiz_id": 1,
  "quiz_title": "Python Basics",
  "total_submissions": 42,
  "average_score": 7.5,
  "average_percentage": 75.0,
  "highest_score": 10.0,
  "lowest_score": 2.0,
  "pass_rate": 80.95,
  "question_stats": [
    {
      "question_id": 1,
      "question_text": "What does len() return?",
      "total_answers": 42,
      "correct_answers": 38,
      "correct_rate": 90.48
    }
  ]
}
```

### 5.6 Grading Service

File: `backend/app/services/grading.py`

The grading service runs synchronously inside the submission endpoint, immediately after the answer records are saved.

**`grade_submission(submission, quiz, db)`**
- Builds a `{question_id: Question}` map from the quiz's questions.
- For each `Answer` record in the submission:
  - `multiple_choice` / `true_false`: calls `_grade_choice(answer_value, options)` -- checks if the selected option `id` matches an option where `is_correct=True`.
  - `short_answer`: calls `_grade_short_answer(answer_value, options)` -- case-insensitive, whitespace-stripped match against all accepted answers.
  - Unknown question ID: marks as incorrect, 0 points.
- Sets `submission.score`, `submission.max_score`, `submission.percentage`, `submission.graded_at`.

**Grading rules:**
- Partial credit is NOT supported -- a question is fully correct or zero.
- Short answers are matched case-insensitively.
- Unanswered questions (null `answer_value`) always score zero.

### 5.7 Analytics Service

File: `backend/app/services/analytics.py`

**`get_quiz_analytics(quiz, db)`**: Queries all graded submissions for the quiz, computes average/min/max scores, pass rate (percentage >= 60%), and per-question correct rates.

**`get_student_analytics(user, db)`**: Returns total submissions, average percentage, number of quizzes passed, and the 5 most recent submissions.

### 5.8 Backend File Structure

```
backend/app/main.py          -- FastAPI app, CORS middleware, router registration, DB init
backend/app/database.py      -- engine, SessionLocal, Base, get_db()
backend/app/models.py        -- User, Quiz, Question, Submission, Answer
backend/app/schemas.py       -- All Pydantic schemas
backend/app/core/config.py   -- Settings
backend/app/core/security.py -- verify_password, get_password_hash, create_access_token, decode_access_token
backend/app/core/dependencies.py -- get_current_user, get_current_instructor, get_current_student
backend/app/routers/auth.py
backend/app/routers/quizzes.py
backend/app/routers/submissions.py
backend/app/routers/analytics.py
backend/app/services/grading.py
backend/app/services/analytics.py
```

---

## 6. Frontend -- Next.js

### 6.1 App Router Structure

Next.js 14 with the App Router (`app/` directory). All pages are React Server Components by default; interactive components use `"use client"` at the top.

### 6.2 Pages & Components

| Route | File | Role | Description |
|---|---|---|---|
| `/` | `app/page.tsx` | All | Landing page with published quiz list |
| `/auth/login` | `app/auth/login/page.tsx` | Guest | Login form |
| `/auth/register` | `app/auth/register/page.tsx` | Guest | Registration form with role selector |
| `/dashboard` | `app/dashboard/page.tsx` | Instructor | List own quizzes, create/edit/delete |
| `/quizzes/create` | `app/quizzes/create/page.tsx` | Instructor | Create quiz + add questions |
| `/quizzes/[id]/edit` | `app/quizzes/[id]/edit/page.tsx` | Instructor | Edit quiz + questions |
| `/quizzes/[id]` | `app/quizzes/[id]/page.tsx` | Student | Take a quiz |
| `/quizzes/[id]/results` | `app/quizzes/[id]/results/page.tsx` | Student | View graded results |
| `/analytics` | `app/analytics/page.tsx` | Student | Personal performance stats |
| `/analytics/quiz/[id]` | `app/analytics/quiz/[id]/page.tsx` | Instructor | Per-quiz analytics |

**Key reusable components:**

- `Navbar.tsx` -- shows login/logout, role-aware nav links
- `QuizCard.tsx` -- displays quiz summary (title, question count, time limit)
- `QuestionEditor.tsx` -- form for creating/editing a single question with dynamic option fields
- `AnswerForm.tsx` -- renders the appropriate input per question type during quiz-taking

### 6.3 API Client Layer

File: `frontend/lib/api.ts`

```typescript
import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
});

// Attach JWT to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Redirect to login on 401
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('access_token');
      window.location.href = '/auth/login';
    }
    return Promise.reject(err);
  }
);

export default api;
```

**Function modules:**

`frontend/lib/auth.ts` -- `login()`, `register()`, `getMe()`
`frontend/lib/quizzes.ts` -- `listPublished()`, `getPublished()`, `createQuiz()`, `updateQuiz()`, `deleteQuiz()`, `addQuestion()`, `submitQuiz()`
`frontend/lib/analytics.ts` -- `getQuizAnalytics()`, `getMyAnalytics()`

### 6.4 Auth Context

File: `frontend/context/AuthContext.tsx`

```typescript
interface AuthContextType {
  user: UserOut | null;
  token: string | null;
  login: (token: string) => void;
  logout: () => void;
  isInstructor: boolean;
  isStudent: boolean;
}
```

- Wraps the entire app in `app/layout.tsx`.
- On mount, reads token from `localStorage`, calls `GET /auth/me` to hydrate the user object.
- `login()` stores token, sets user state.
- `logout()` clears token, redirects to `/`.

### 6.5 Environment Variables

File: `frontend/.env.local` (copy from `.env.local.example`)

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
# For production:
# NEXT_PUBLIC_API_URL=https://your-backend.onrender.com
```

---

## 7. Testing Strategy

### Test Files

| File | Type | Count | Focus |
|---|---|---|---|
| `test_auth.py` | Integration | 13 | Register, login, /me, error cases |
| `test_quizzes.py` | Integration | 20 | CRUD, role enforcement, answer stripping |
| `test_submissions.py` | Integration | 9 | Submit, grade, duplicate, access control |
| `test_analytics.py` | Integration | 8 | Quiz analytics, student analytics, role guards |
| `test_grading.py` | Unit | 14 | Grading functions in isolation |

**Total: 64 tests**

### Coverage Configuration

`pytest.ini`:
```ini
[pytest]
testpaths = tests
addopts = --cov=app --cov-report=term-missing --cov-fail-under=80
```

### Test Database

Tests use a separate SQLite database (`test_quiz.db`) created and dropped per test function via fixtures in `conftest.py`. The `get_db` dependency is overridden using `app.dependency_overrides`.

### Key Fixtures (conftest.py)

```python
@pytest.fixture(scope="function")
def db():         # fresh SQLite DB per test

@pytest.fixture(scope="function")
def client(db):   # TestClient with DB override

@pytest.fixture
def instructor_user(db):  # creates instructor user in DB

@pytest.fixture
def student_user(db):     # creates student user in DB

@pytest.fixture
def instructor_token(client, instructor_user):  # logs in, returns JWT

@pytest.fixture
def student_token(client, student_user):        # logs in, returns JWT

@pytest.fixture
def instructor_headers(instructor_token):  # { "Authorization": "Bearer ..." }

@pytest.fixture
def student_headers(student_token):

@pytest.fixture
def sample_quiz(db, instructor_user):
    # Unpublished quiz with 3 questions:
    # Q1: multiple_choice, 1pt -- correct answer: "b" (4)
    # Q2: true_false, 1pt -- correct: "true"
    # Q3: short_answer, 2pt -- correct: "Paris"

@pytest.fixture
def published_quiz(db, sample_quiz):  # same quiz with is_published=True
```

### Running Tests

```bash
cd backend
pytest                    # run all, enforce 80% coverage
pytest -v                 # verbose output
pytest tests/test_auth.py # single file
pytest -k "test_login"    # filter by name
```

---

## 8. Sequence Diagrams

### 8.1 User Registration & Login

```mermaid
sequenceDiagram
    participant C as Client
    participant API as FastAPI
    participant DB as Database

    C->>API: POST /api/v1/auth/register {email, username, password, role}
    API->>DB: Check email/username uniqueness
    DB-->>API: Not found
    API->>DB: INSERT User (hashed_password)
    DB-->>API: User record
    API-->>C: 201 UserOut

    C->>API: POST /api/v1/auth/login {username, password}
    API->>DB: SELECT User WHERE username=...
    DB-->>API: User record
    API->>API: bcrypt.verify(password, hashed_password)
    API->>API: jwt.encode({sub: user.id, role: user.role})
    API-->>C: 200 {access_token, token_type}
```

### 8.2 Quiz Submission & Auto-Grading

```mermaid
sequenceDiagram
    participant S as Student
    participant API as FastAPI
    participant GS as GradingService
    participant DB as Database

    S->>API: POST /api/v1/submissions/quiz/{id} [JWT]
    API->>DB: Verify quiz is published
    API->>DB: Check no existing submission
    API->>DB: INSERT Submission (ungraded)
    API->>DB: INSERT Answer records
    API->>GS: grade_submission(submission, quiz)
    GS->>GS: For each answer: _grade_choice() or _grade_short_answer()
    GS->>DB: UPDATE Answer.is_correct, Answer.points_awarded
    GS->>DB: UPDATE Submission.score, max_score, percentage, graded_at
    API->>DB: COMMIT
    API-->>S: 201 SubmissionOut (with graded answers)
```

### 8.3 Instructor Creates & Publishes Quiz

```mermaid
sequenceDiagram
    participant I as Instructor
    participant API as FastAPI
    participant DB as Database

    I->>API: POST /api/v1/quizzes/ [JWT, role=instructor]
    API->>DB: INSERT Quiz (is_published=false)
    API-->>I: 201 QuizOut

    loop For each question
        I->>API: POST /api/v1/quizzes/{id}/questions
        API->>DB: INSERT Question with options JSON
        API-->>I: 201 QuestionOut
    end

    I->>API: PUT /api/v1/quizzes/{id} {is_published: true}
    API->>DB: UPDATE Quiz.is_published = true
    API-->>I: 200 QuizOut
```

---

## 9. Local Development Setup

### Prerequisites

- Python 3.11+
- Node.js 18+
- Git

### Backend Setup

```bash
# Clone the repo
git clone https://github.com/your-username/quizzmaster.git
cd quizzmaster

# Set up backend
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env -- set SECRET_KEY to a random string

# Run the server (creates SQLite DB automatically on first start)
uvicorn app.main:app --reload --port 8000

# API docs available at:
# http://localhost:8000/docs   (Swagger UI)
# http://localhost:8000/redoc  (ReDoc)
```

### Frontend Setup

```bash
cd ../frontend
npm install
cp .env.local.example .env.local
# .env.local already has NEXT_PUBLIC_API_URL=http://localhost:8000

npm run dev
# App available at http://localhost:3000
```

### Running Tests

```bash
cd backend
pytest
# Coverage report printed to terminal
# HTML report: htmlcov/index.html
```

---

## 10. Docker Setup

### backend/Dockerfile

```dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
EXPOSE 8000
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

### docker-compose.yml (root)

```yaml
version: '3.9'
services:
  backend:
    build: ./backend
    ports:
      - "8000:8000"
    environment:
      - DATABASE_URL=sqlite:///./quiz_platform.db
      - SECRET_KEY=local-dev-secret
      - CORS_ORIGINS=["http://localhost:3000"]
    volumes:
      - ./backend:/app

  frontend:
    image: node:18-alpine
    working_dir: /app
    volumes:
      - ./frontend:/app
    ports:
      - "3000:3000"
    environment:
      - NEXT_PUBLIC_API_URL=http://localhost:8000
    command: sh -c "npm install && npm run dev"
    depends_on:
      - backend
```

```bash
# Start both services
docker-compose up --build
```

---

## 11. Deployment Guide

### Backend -- Render (Free Tier)

1. Push code to GitHub.
2. Go to [render.com](https://render.com) → New → Web Service → Connect your repo.
3. Settings:
   - **Root Directory:** `backend`
   - **Runtime:** Python 3
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
4. Environment Variables (set in Render dashboard):
   - `SECRET_KEY` -- generate with `python -c "import secrets; print(secrets.token_hex(32))"`
   - `DATABASE_URL` -- use Render's free PostgreSQL add-on URL, or SQLite for demo
   - `CORS_ORIGINS` -- `["https://your-frontend.vercel.app"]`
5. Deploy. Note the public URL (e.g. `https://quizzmaster-api.onrender.com`).

**PostgreSQL on Render:**
- Add-on → PostgreSQL → Free tier.
- Copy the **Internal Database URL** into `DATABASE_URL`.
- SQLAlchemy handles PostgreSQL without code changes (remove `connect_args` from `create_engine` call when using PostgreSQL).

### Frontend -- Vercel (Free Tier)

1. Go to [vercel.com](https://vercel.com) → New Project → Import from GitHub.
2. Set **Root Directory** to `frontend`.
3. Environment Variables:
   - `NEXT_PUBLIC_API_URL` = `https://quizzmaster-api.onrender.com`
4. Deploy. Note the public URL.
5. Go back to Render → update `CORS_ORIGINS` with the Vercel URL → redeploy backend.

### CORS Configuration

Ensure `CORS_ORIGINS` in the backend `.env` (or Render env vars) includes the exact frontend origin:
```
CORS_ORIGINS=["https://your-project.vercel.app"]
```

---

## 12. Design Decisions & Tradeoffs

### Database: SQLite (dev) → PostgreSQL (prod)

**Decision:** SQLite for local development; PostgreSQL for production.

**Rationale:** SQLite requires zero configuration and no external service, making onboarding instant. SQLAlchemy abstracts the difference, so switching to PostgreSQL requires only changing `DATABASE_URL`. PostgreSQL is necessary in production for concurrency and reliability.

**Tradeoff:** SQLite does not support all PostgreSQL features (e.g. row-level locking). Keep dev and prod parity by running PostgreSQL locally via Docker if strict parity is needed.

### Auth: JWT (stateless) vs Session-based

**Decision:** JWT stored in `localStorage`, sent as Bearer token.

**Rationale:** Stateless -- no server-side session store needed. Works seamlessly with a separate frontend domain (Vercel + Render). Simpler to implement for an API-first architecture.

**Tradeoff:** Tokens cannot be invalidated before expiry without a token blocklist. For this assessment scope (24h expiry), this is acceptable.

### Question Types: JSON column for options

**Decision:** Store question options as a JSON column rather than a separate `options` table.

**Rationale:** Reduces join complexity for a data structure that is always read together with its question. Flexible enough to accommodate all three question types with a single field.

**Tradeoff:** Cannot query individual options with SQL efficiently. For analytics (per-option selection rates), a separate table would be more efficient at scale. For this project's scope, JSON is sufficient.

### Grading: Synchronous vs Asynchronous

**Decision:** Grading runs synchronously in the submission request.

**Rationale:** Grading is a simple in-memory computation (no external API calls). Synchronous grading means students receive their results instantly in the same API response. No need for polling or websockets.

**Tradeoff:** For very large quizzes with thousands of questions, a background task queue (Celery + Redis) would be more appropriate. Out of scope for this assessment.

### One Submission Per Student Per Quiz

**Decision:** Enforce uniqueness at the application layer (409 conflict).

**Rationale:** Prevents grade manipulation through multiple submissions. Could add a database unique constraint on `(quiz_id, student_id)` as a belt-and-suspenders measure.

### Short Answer Grading: Case-Insensitive Exact Match

**Decision:** Normalise both student answer and accepted answers to lowercase + strip whitespace before comparing.

**Rationale:** Avoids penalising students for capitalisation differences ("paris" vs "Paris"). More complex fuzzy matching (e.g. Levenshtein distance) is out of scope.

**Tradeoff:** Typos will still be marked incorrect. Instructors should add common misspellings to the accepted answers list.

---

## 13. GitHub Workflow

### Branch Strategy

```
main          -- production-ready code
develop       -- integration branch
feature/*     -- feature branches (e.g. feature/auth, feature/quiz-crud)
bugfix/*      -- bug fix branches
```

### Issue Tracking

Create a GitHub Issue for each major feature before starting:
- `[FEATURE] User authentication (register/login/JWT)`
- `[FEATURE] Quiz CRUD (instructor)`
- `[FEATURE] Question management`
- `[FEATURE] Quiz submission & auto-grading`
- `[FEATURE] Analytics endpoints`
- `[FEATURE] Frontend -- auth pages`
- `[FEATURE] Frontend -- quiz list & taking`
- `[FEATURE] Frontend -- instructor dashboard`
- `[FEATURE] Deployment (Render + Vercel)`

### Pull Request Checklist

Before merging a PR:
- [ ] All tests pass (`pytest`)
- [ ] Coverage >= 80% (`pytest-cov`)
- [ ] New endpoints have at least one integration test
- [ ] Code reviewed (self or peer)
- [ ] PR description links the related GitHub Issue
- [ ] No secrets or `.env` files committed

### Commit Message Format

```
<type>(<scope>): <short description>

Examples:
feat(auth): add JWT login endpoint
feat(quizzes): implement question CRUD
fix(grading): handle null answer_value for short answer
test(submissions): add duplicate submission rejection test
docs: update README with deployment instructions
```

### Suggested Implementation Order

1. Project scaffold (monorepo, Dockerfile, requirements.txt)
2. Database models + Alembic initial migration
3. Auth endpoints + JWT security
4. Quiz CRUD (instructor)
5. Question management
6. Quiz browse + student view (answer stripping)
7. Submission + grading service
8. Analytics endpoints
9. All tests (aim for >80% coverage)
10. Frontend -- auth pages
11. Frontend -- quiz list + take quiz
12. Frontend -- instructor dashboard + quiz creation
13. Frontend -- results + analytics pages
14. Deployment (Render backend, Vercel frontend)
15. README polish + sequence diagrams

---

## Requirements.txt (pinned)

```
fastapi==0.111.0
uvicorn[standard]==0.29.0
sqlalchemy==2.0.30
alembic==1.13.1
python-jose[cryptography]==3.3.0
passlib[bcrypt]==1.7.4
python-multipart==0.0.9
pydantic==2.7.1
pydantic-settings==2.2.1
pydantic[email]==2.7.1
email-validator==2.1.1
pytest==8.2.0
pytest-cov==5.0.0
httpx==0.27.0
```

---

*This document covers the complete specification for building QuizzMaster from scratch. Follow the implementation order in Section 13 and refer to each section as you build the corresponding module.*

