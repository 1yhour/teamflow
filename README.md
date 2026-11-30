# TeamFlow

**TeamFlow** is a collaborative project management web application designed to help teams organize projects, manage tasks, and track progress in one centralized workspace.

The platform allows team members to collaborate, assign responsibilities, and stay updated on project activities in real time.

## ✨ Features

- **Authentication** – Secure user registration and login.
- **Team Management** – Create teams and invite members.
- **Project Management** – Create, organize, and manage projects.
- **Task Management** – Create, assign, update, and track tasks.
- **Kanban Board** – Visualize tasks using Todo, In Progress, and Done columns.
- **Real-time Collaboration** – Receive live updates when team activities change.
- **Comments** – Communicate and discuss tasks with team members.
- **File Attachments** – Upload and share project-related files.
- **Dashboard** – Monitor project progress and team activities.

## 🛠️ Tech Stack

| Category | Technology |
|---|---|
| Frontend | Next.js |
| Language | TypeScript |
| Styling | Tailwind CSS |
| UI Components | shadcn/ui |
| Backend | Supabase |
| Database | PostgreSQL |
| Authentication | Supabase Auth |
| Real-time | Supabase Realtime |
| File Storage | Supabase Storage |
| Deployment | Vercel |

## 🚀 Getting Started

### Prerequisites

- Node.js
- npm
- Git
- Supabase account

### Installation

1. Clone the repository:

   ```bash
   git clone <your-repository-url>
   ```

2. Navigate to the project directory:

   ```bash
   cd teamflow
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Create a `.env.local` file in the root directory:

   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
   ```

   In the Supabase dashboard, add `http://localhost:3000/auth/callback` to
   **Authentication → URL Configuration → Redirect URLs**. Email confirmation
   links will not work until this URL is allowlisted.

5. Start the development server:

   ```bash
   npm run dev
   ```

6. Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📁 Project Structure

```text
teamflow/
├── public/
├── src/
│   ├── app/
│   ├── components/
│   ├── features/
│   ├── lib/
│   └── types/
├── supabase/
│   ├── migrations/
│   └── seed.sql
├── .env.local
└── package.json
```

## 🎯 Project Objectives

- Gain practical experience with Supabase.
- Understand PostgreSQL database design and relationships.
- Implement authentication and Row Level Security (RLS).
- Explore real-time communication using Supabase Realtime.
- Build a scalable and maintainable full-stack web application.
- Practice modern web development workflows.

## 📌 Project Status

**Status:** In Development

TeamFlow is being developed as a hands-on learning project to explore modern full-stack development with Next.js and Supabase.

## 📄 License

This project is developed for educational and portfolio purposes.