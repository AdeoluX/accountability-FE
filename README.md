# Accountability App Frontend

A Next.js frontend for the accountability application with task management and partner features.

## Features

- User authentication (login/signup)
- Task management (create, edit, complete, delete)
- Accountability partner management
- Real-time notifications
- Responsive design with Tailwind CSS

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- Backend API running on port 3000

### Installation

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a `.env.local` file in the root directory:

   ```
   NEXT_PUBLIC_API_URL=http://localhost:3000/api/v1
   ```

3. Start the development server:

   ```bash
   npm run dev
   ```

4. Open [http://localhost:3001](http://localhost:3001) in your browser.

## Project Structure

```
src/
├── app/                    # Next.js app directory
│   ├── auth/              # Authentication pages
│   ├── dashboard/         # Dashboard pages
│   └── layout.tsx         # Root layout
├── components/            # Reusable components
├── contexts/              # React contexts
├── lib/                   # Utility functions and API client
└── types/                 # TypeScript type definitions
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## Tech Stack

- Next.js 14
- TypeScript
- Tailwind CSS
- React Hook Form
- Axios
- Lucide React (icons)
