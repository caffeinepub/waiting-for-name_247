# Technical Assessment: Online Quiz Platform
**Stack:** Python FastAPI · Any Frontend Framework · Free-tier Deployment

---

## Overview

We would like you to build and deploy a full-stack Online Quiz Platform. This assessment evaluates your ability to architect a clean REST API, make thoughtful design decisions, build a functional frontend, and ship a working product to a publicly accessible URL.

There is no single correct solution. We are more interested in how you think, structure your code, and communicate your decisions than in how many features you complete.

---

## The Problem

Build an Online Quiz Platform where **Instructors** can create and manage quizzes, and **Students** can take quizzes and receive graded results.

> **Role note:** Instructors and Students are conceptual roles used throughout this document to describe who performs which actions. You do not need to enforce these roles in the API unless you implement the optional authentication bonus.

> **Full-stack note:** This is primarily a backend assessment. The frontend is required to demonstrate that you can ship a complete working product, but it does not need to be visually polished or feature-rich. A clean, functional interface that covers the required flows is perfectly acceptable. If you are more comfortable on the backend, lean on LLM tools to help you get the frontend done.

---

## Core Requirements

### 1. Quiz Management

Instructors should be able to:

- Create quizzes with a title, description, and passing score threshold
- Add questions to a quiz. Support at least the following question types:
  - Multiple choice (single correct answer)
  - True / False
  - Short answer (exact or case-insensitive match — document your choice)
- Edit existing quizzes and questions
- Delete quizzes or individual questions
- Retrieve a quiz with its full list of questions

Each question must store: question text, question type, correct answer, point value, and any type-specific metadata (e.g. answer options for multiple choice).

> **Design note:** How you model different question types in your database and API is a deliberate open decision. Document your approach and the tradeoffs you considered.

---

### 2. Student Submissions & Grading

The system should allow:

- A student to submit answers for a quiz (identified by name or student ID — your choice)
- Automatic grading of the submission upon receipt
- Returning a detailed result including:
  - Total score and percentage
  - Pass / fail status based on the quiz threshold
  - Per-question feedback (correct answer vs. submitted answer)
- Tracking multiple attempts by the same student on the same quiz

---

### 3. Analytics & Insights

Provide the following analytical endpoints for instructors:

- **Quiz-level metrics:** average score, pass rate, number of attempts, highest and lowest scores
- **Student leaderboard:** ranked list of students by score for a given quiz (per quiz, not global)
- **Platform summary:** total quizzes, total submissions, overall pass rate across the platform

---

## Deliverables

### 1. FastAPI Backend Application

- Fully functional REST API implementing all features above
- Clean project structure with clear separation of concerns (routers, models, services, schemas)
- Proper Pydantic request/response models with validation
- Meaningful error handling for invalid inputs and edge cases
- Use any database of your choice (relational or document-based) — document what you chose and why
- Unit tests are **mandatory** using `pytest`. Test coverage must be greater than 80% — however, we value test quality over hitting a number. Meaningful tests that cover critical paths and edge cases are more important than shallow tests written just to reach the threshold
- Include a `requirements.txt` with all Python dependencies. **Pin all versions** (e.g. `fastapi==0.111.0`) — unpinned dependencies can cause the application to break across environments

### 2. Dockerfile

- Provide a working Dockerfile to containerize the FastAPI backend
- The container should start the application and expose the appropriate port
- The application must run successfully inside the container

### 3. Frontend Application

Build a minimal but functional frontend that covers the following flows. It does not need to be visually polished — working functionality and clean code matter more.

Required views:

- **Quiz browser:** list all available quizzes
- **Quiz builder:** create a quiz and add questions to it
- **Quiz-taking interface:** render questions, accept answers, and submit
- **Results screen:** display score, pass/fail status, and per-question feedback
- **Instructor analytics view:** show quiz metrics, leaderboard, and platform summary

You may use any frontend framework or library (React, Vue, plain HTML + JS, etc.). The frontend must communicate with your FastAPI backend via the REST API.

### 4. Deployment

Deploy the full application so it is publicly accessible. Use any free-tier platform:

- **Frontend:** Vercel, Netlify, Firebase Hosting, GitHub Pages, or any equivalent
- **Backend:** Render, Railway, Fly.io, Google Cloud Run, or any equivalent free-tier platform
- **Database:** Use whatever fits your stack — just make sure it is accessible from your deployed backend

### 5. README.md

Your README is part of the assessment and should be structured into two clear sections:

**Setup & Deployment**
- Prerequisites and how to run the project locally (with and without Docker)
- **Live frontend URL** — publicly accessible, usable directly in the browser
- **Live backend URL** — where the FastAPI Swagger docs (`/docs`) are accessible and real API calls can be made
- Which hosting platforms you chose and why
- How the frontend and backend are connected (CORS configuration, API base URL handling)
- Any assumptions, limitations, or known issues
- Example API calls (optional but appreciated)

**Architecture & Design Decisions**
- A high-level description of your system architecture and how the components fit together
- Your data model and how you handled different question types
- Your database and technology choices, and the reasoning behind them
- Key design decisions and the tradeoffs you considered (e.g. how you modelled different question types, how grading is handled)
- **At least one sequence diagram** illustrating the quiz submission and grading flow — this should show the interaction between the student, frontend, API, and database
- If you implemented authentication as a bonus, include a second sequence diagram for the auth flow

You may use any diagramming tool — Mermaid (embeds directly in GitHub markdown), Draw.io, Lucidchart, or PlantUML. Export diagrams as PNG or SVG and include them in the repo, or embed them inline if using Mermaid.

---

## Bonus Considerations (Optional)

These are not required but will strengthen your submission if time allows:

- **Authentication & Authorization** — JWT-based auth with separate instructor and student roles; instructors can manage quizzes, students can only take them
- **Time-limited quizzes** — enforce a time limit per quiz attempt
- **Question randomization** — shuffle question order per attempt
- **Pagination** — on quiz listings and leaderboard endpoints

---

## GitHub Workflow

We expect you to follow a standard engineering workflow throughout this assessment. This is not optional — it is part of how we evaluate how you work, not just what you build.

- **Create a GitHub issue for every meaningful task** before you start working on it — features, bug fixes, setup tasks, and design decisions all count
- Each issue should have a **clear title** and a **brief description** of what needs to be done and why
- **Reference issues in your commits** using GitHub's linking syntax (e.g. `closes #5`, `refs #12`) so your work history is traceable
- Close issues as you complete them — your issue tracker should reflect the real state of your progress
- **Every pull request should go through an AI-assisted code review before it is merged** — use any tool you are comfortable with (some free options: CodeRabbit, Sourcery, Cursor, or manually via ChatGPT / Claude). Make sure review findings are addressed before merging
- **Optionally** set up a GitHub Project board (To Do → In Progress → Done) to manage your issues. This is not required but is a strong signal of professional workflow habits

---

## Evaluation Criteria

The table below shows how submissions are evaluated. Areas marked **High** are the most critical and will carry the most weight in our assessment.

| Area | Priority | What We Are Looking For |
|---|---|---|
| API Design | 🔴 High | Clean, RESTful, consistent, well-validated |
| Data Modeling | 🔴 High | Thoughtful schema design for flexible question types |
| Code Quality | 🔴 High | Readable, organized, separation of concerns |
| Grading Logic | 🔴 High | Correct, handles edge cases, clearly documented |
| Unit Tests | 🔴 High | Meaningful coverage above 80%, focused on critical paths |
| GitHub Workflow | 🟡 Medium | Issues created, commits linked, PRs reviewed before merging |
| README & Architecture | 🟡 Medium | Clear, honest, communicates decisions and tradeoffs |
| Deployment | 🟡 Medium | Live URLs work, CORS is handled, infrastructure is documented |
| Frontend | 🟢 Low | Functional and covers required flows — polish is not expected |

---

## Notes

- **Using LLMs and AI coding tools is completely fine** — vibe coding is welcome. If you are not comfortable with certain parts of the stack (frontend or backend), feel free to lean on AI assistance to get through it. We care about the end result and your ability to make good decisions, not whether every line was written by hand
- That said, **be prepared to walk us through your submission** in a follow-up conversation. You should be able to explain your architecture, justify your decisions, and discuss any part of the code — regardless of how it was written
- If you make assumptions or skip something intentionally, document it — we value transparency over silence
- There is no strict time limit, but a reasonable expectation is **5–7 days**
- If something is unclear, make a decision, document it, and move on — this is intentional

---

## Submission

Please submit the following:

1. A link to your **GitHub repository** containing all source code. You can structure this however you prefer:
   - A **monorepo** with frontend and backend under separate folders (e.g. `/frontend` and `/backend`) — recommended if you want to keep issues, PRs, and project board in one place
   - **Two separate repos** — one for frontend, one for backend. If you go this route, make sure to submit both links
2. The **live frontend URL**
3. The **live backend URL** (Swagger docs accessible at `/docs`)
