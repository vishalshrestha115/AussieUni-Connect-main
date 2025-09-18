# AU Stuverse

A comprehensive International Student Hub for Australia built with Next.js 14, TypeScript, Tailwind CSS, shadcn/ui and Supabase.

## 🚀 Features

### Public Pages

- **Home**: Landing page with feature overview and quick navigation.
- **Universities**: Browse and search Australian universities with detailed information.
- **Cities**: Explore student-friendly cities with cost of living and community info
- **Resources**: Access guides on visas, study tips, and internships
- **Search**: Global search across universities, cities, and resources.

### Protected Features (Requires Sign In)

- **Social Feed**: Share posts, connect with students, and engage with the community
- **Jobs Board**: Find and post student-friendly job opportunities
- **Room Listings**: Discover and list accommodation near universities
- **Chat**: Real-time messaging with fellow international students
- **Profile Management**: Customize your profile and track your activity
- **Settings**: Manage notifications, privacy, and account preferences

## 🛠 Tech Stack

- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **UI Components**: shadcn/ui
- **Icons**: Lucide React
- **State Management**: React hooks with localStorage persistence
- **Data**: Mock data with simulated API calls

## 📁 Project Structure.

\`\`\`
app/
├── (public)/ # Public routes
│ ├── universities/ # University listings and details
│ ├── cities/ # City information pages
│ ├── resources/ # Resource articles and guides
│ ├── search/ # Global search functionality
│ ├── signin/ # Sign in page (UI only)
│ └── signup/ # Sign up page (UI only)
├── (protected)/ # Protected routes (require authentication)
│ ├── feed/ # Social feed and posting
│ ├── jobs/ # Job board and posting
│ ├── rooms/ # Room listings and posting
│ ├── chat/ # Real-time chat system
│ ├── profile/ # User profile management
│ └── settings/ # Account settings
├── \_mock/ # Mock data files
│ ├── users.ts
│ ├── universities.ts
│ ├── cities.ts
│ ├── resources.ts
│ ├── posts.ts
│ ├── jobs.ts
│ ├── rooms.ts
│ └── chat.ts
├── layout.tsx # Root layout with navigation
└── page.tsx # Home page

components/
├── ui/ # shadcn/ui components
├── cards/ # Content card components
├── navbar.tsx # Top navigation bar
├── sidenav.tsx # Sidebar navigation
├── protected-route.tsx # Authentication wrapper
├── theme-toggle.tsx # Dark/light mode toggle
├── empty-state.tsx # Empty state component
├── skeletons.tsx # Loading skeletons
└── report-button.tsx # Content reporting system

lib/
├── api.ts # Mock API functions
├── auth.ts # Authentication system
├── format.ts # Utility formatting functions
└── utils.ts # General utilities

types.ts # TypeScript type definitions
\`\`\`

## 🔧 Development Setup

1. **Clone and install dependencies**:
   \`\`\`bash
   git clone <repository-url>
   cd AU Stuverse-connect
   npm install
   \`\`\`

2. **Start development server**:
   \`\`\`bash
   npm run dev
   \`\`\`

3. **Open in browser**:
   Navigate to `http://localhost:3000`

## 🔐 Authentication System

### Current Implementation (MVP)

- **Type**: Boolean flag with localStorage persistence
- **Location**: `lib/auth.ts`
- **Default State**: `false` (not authenticated)

### Switching Authentication State

For development and testing purposes:

1. **Sign In**: Use the sign-in form (any email/password works)
2. **Manual Toggle**: Modify `lib/auth.ts` and call `setAuthState(true)`
3. **Browser Storage**: Authentication persists across browser sessions
4. **Sign Out**: Use the sign-out option in the user menu

### Protected Routes

Routes under `app/(protected)/` require authentication:

- `/feed` - Social feed
- `/jobs` - Job board
- `/rooms` - Room listings
- `/chat` - Chat system
- `/profile` - User profile
- `/settings` - Account settings

When not authenticated, users see a "Sign in to continue" card with links to sign-in/sign-up pages.

## 📊 Mock Data System

### Data Location

All mock data is stored in `app/_mock/` directory:

- `users.ts` - User profiles and information
- `universities.ts` - University data with support info
- `cities.ts` - City information and statistics
- `resources.ts` - Educational articles and guides
- `posts.ts` - Social feed posts
- `jobs.ts` - Job listings
- `rooms.ts` - Accommodation listings
- `chat.ts` - Chat message history

### API Layer

Mock API functions in `lib/api.ts` simulate real backend calls:

- **Async operations**: All functions return Promises with simulated delays
- **CRUD operations**: Create, read, update operations for posts, jobs, rooms
- **Filtering**: Client-side filtering for search and category functions
- **State management**: In-memory state updates for real-time features

### Replacing with Real APIs

To connect to real backend services:

1. **Update `lib/api.ts`**: Replace mock functions with actual HTTP calls
2. **Environment variables**: Add API endpoints to environment configuration
3. **Authentication**: Integrate with real auth providers (Auth0, Supabase, etc.)
4. **Database**: Connect to PostgreSQL, MongoDB, or other databases
5. **File uploads**: Implement image/file upload for posts and room photos

Example API replacement:
\`\`\`typescript
// Before (Mock)
export const getJobs = async (): Promise<Job[]> => {
await delay()
return mockJobs
}

// After (Real API)
export const getJobs = async (): Promise<Job[]> => {
const response = await fetch('/api/jobs')
return response.json()
}
\`\`\`

## 🎨 UI/UX Features

### Design System

- **Colors**: Professional blue/gray palette with accent colors
- **Typography**: Geist Sans for headings, system fonts for body text
- **Components**: Consistent shadcn/ui components throughout
- **Responsive**: Mobile-first design with desktop enhancements
- **Accessibility**: Semantic HTML, ARIA labels, keyboard navigation

### Interactive Elements

- **Loading States**: Skeleton components for better perceived performance
- **Empty States**: Helpful messages and actions when no content exists
- **Form Validation**: Client-side validation with error messages
- **Toast Notifications**: Success/error feedback for user actions
- **Report System**: Content moderation with categorized reporting

### Theme Support

- **Light/Dark Mode**: System preference detection with manual toggle
- **Persistence**: Theme choice saved to localStorage
- **Smooth Transitions**: Animated theme switching

## 🚀 Deployment

### Vercel (Recommended)

1. Connect your GitHub repository to Vercel
2. Deploy automatically on push to main branch
3. Environment variables can be configured in Vercel dashboard

### Other Platforms

The app is a standard Next.js application and can be deployed to:

- Netlify
- AWS Amplify
- Railway
- DigitalOcean App Platform

## 🔮 Future Enhancements

### Backend Integration

- Real-time chat with WebSocket connections
- File upload system for images and documents
- Push notifications for mobile devices
- Advanced search with full-text indexing

### Features

- Private messaging between users
- Event calendar and RSVP system
- Marketplace for buying/selling items
- Study group formation and management
- University application tracking
- Visa status and deadline reminders

### Technical Improvements

- Server-side rendering for better SEO
- Progressive Web App (PWA) capabilities
- Advanced caching strategies
- Performance monitoring and analytics
- Automated testing suite

## 📝 License

This project is built as an MVP demonstration. Please ensure you have appropriate licenses for any production use.

## 🤝 Contributing

This is an MVP built for demonstration purposes. For production use, consider:

- Adding comprehensive error handling
- Implementing proper security measures
- Adding automated testing
- Setting up CI/CD pipelines
- Adding monitoring and logging systems
