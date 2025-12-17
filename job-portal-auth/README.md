# Job Portal Authentication App

A modern Angular application demonstrating complete authentication flow including login, access tokens, refresh tokens, logout, and protected job portal pages.

## 🚀 Features

### Authentication
- **Login System**: Secure login with username and password validation
- **Access Token**: JWT-like token management with 120-second expiration
- **Refresh Token**: Automatic silent token refresh before expiration
- **Logout**: Complete session cleanup with redirect to login
- **Route Protection**: Guards preventing unauthorized access to protected pages

### Job Portal
- **Job Listings**: Browse available job positions with company details
- **Search**: Filter jobs by title or company name
- **Location Filter**: Filter jobs by location
- **Job Application**: Apply for jobs with form validation
- **Auto-filled Fields**: Job title automatically populated from selected job

### User Experience
- **Premium UI/UX**: Modern, clean design with smooth animations
- **Responsive Design**: Works seamlessly on desktop and mobile devices
- **Session Timer**: Visual countdown showing token expiration time
- **Loading States**: Smooth loading indicators for async operations
- **Form Validation**: Real-time validation feedback

## 📋 Prerequisites

- **Node.js**: Version 18.x or higher
- **npm**: Version 9.x or higher (comes with Node.js)

## 🛠️ Installation & Setup

### 1. Clone or Navigate to the Project

```bash
cd job-portal-auth
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Start the Development Server

```bash
npm start
```

Or using npx:

```bash
npx ng serve
```

### 4. Open in Browser

Navigate to `http://localhost:4200` in your browser.

## 🔐 Demo Credentials

Use these credentials to log in:

| Username | Password |
|----------|----------|
| `admin`  | `password` |

## 📁 Project Structure

```
src/
├── app/
│   ├── components/
│   │   ├── login/              # Login page component
│   │   ├── job-list/           # Job listings page
│   │   ├── apply-job/          # Job application page
│   │   └── navbar/             # Navigation component
│   ├── services/
│   │   ├── auth.service.ts     # Authentication logic & token management
│   │   └── job.service.ts      # Job data operations
│   ├── guards/
│   │   └── auth.guard.ts       # Route protection guards
│   ├── interceptors/
│   │   └── auth.interceptor.ts # HTTP interceptor for token injection
│   ├── models/
│   │   ├── auth.model.ts       # Authentication interfaces
│   │   └── job.model.ts        # Job-related interfaces
│   ├── data/
│   │   └── mock-jobs.ts        # Mock job data
│   ├── app.routes.ts           # Application routing
│   ├── app.config.ts           # App configuration
│   └── app.ts                  # Root component
├── styles.scss                 # Global styles
└── index.html                  # Main HTML file
```

## 🔄 Authentication Flow

### Login Flow
1. User enters credentials on `/login` page
2. Mock API validates credentials (username: `admin`, password: `password`)
3. On success, receives:
   ```json
   {
     "accessToken": "access-token-123",
     "refreshToken": "refresh-token-abc",
     "expiresIn": 120
   }
   ```
4. Tokens stored in localStorage
5. User redirected to `/jobs`

### Token Refresh Flow
1. Access token expires after 120 seconds
2. 10 seconds before expiration, automatic refresh triggered
3. Refresh API returns new access token:
   ```json
   {
     "accessToken": "new-access-token-456",
     "expiresIn": 120
   }
   ```
4. New token stored, timer reset
5. Process happens silently without user interaction

### Logout Flow
1. User clicks Logout button
2. All tokens cleared from localStorage
3. Auth state reset
4. User redirected to `/login`
5. Protected routes become inaccessible

## 🛣️ Routes

| Route | Description | Protected |
|-------|-------------|-----------|
| `/login` | Login page | No (redirects to /jobs if authenticated) |
| `/jobs` | Job listings | Yes |
| `/apply/:jobId` | Job application form | Yes |

## 🎨 UI Components

### Login Page
- Username and password fields with validation
- Show/hide password toggle
- Loading state during authentication
- Error message display
- Demo credentials display

### Navigation Bar
- Brand logo with home link
- Jobs link (disabled when not authenticated)
- Session timer (shows remaining token time)
- Login/Logout button
- Mobile responsive menu

### Job List Page
- Search input for job title/company
- Location filter dropdown
- Job cards with:
  - Company logo (first letter)
  - Job title and company
  - Location and salary
  - Job description (truncated)
  - Apply button
- Empty state for no results

### Apply Job Page
- Job summary card
- Application form with:
  - Full Name (required)
  - Email (required, validated)
  - Phone Number (required, validated)
  - Job Title (auto-filled, disabled)
  - Resume URL (optional)
- Success message after submission

## 🔧 Technical Details

### Technologies Used
- **Angular 21**: Latest Angular framework
- **TypeScript**: Type-safe JavaScript
- **SCSS**: CSS preprocessor for styling
- **RxJS**: Reactive programming for async operations
- **Angular Signals**: Modern state management

### Key Implementation Details

#### Token Storage
Tokens are stored in `localStorage` with keys:
- `access_token`: Current access token
- `refresh_token`: Refresh token for obtaining new access tokens
- `expires_at`: Token expiration timestamp

#### Route Guards
- `authGuard`: Protects routes requiring authentication
- `loginGuard`: Prevents authenticated users from accessing login page

#### HTTP Interceptor
- Automatically adds Bearer token to outgoing requests
- Handles 401 errors by attempting token refresh
- Retries original request after successful refresh

## 📝 Available Scripts

| Command | Description |
|---------|-------------|
| `npm start` | Start development server |
| `npm run build` | Build for production |
| `npm run watch` | Build and watch for changes |
| `npm test` | Run unit tests |

## 🌐 Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## 📄 License

This project is for demonstration purposes.

---

## Quick Start Summary

```bash
# 1. Navigate to project
cd job-portal-auth

# 2. Install dependencies
npm install

# 3. Start server
npm start



# 5. Login with: admin / password
```
