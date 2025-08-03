# Codeway Configuration Frontend

A Vue.js 3 frontend application for managing application configuration parameters with Firebase authentication.

## Features

- 🔐 Firebase Authentication
- 📱 Responsive design (mobile-friendly)
- 🎨 Dark theme UI matching the provided designs
- ⚡ Real-time configuration management
- 🌍 Country-based configuration overrides
- 🛡️ Conflict prevention
- 📊 Modern card-based interface

## Screenshots

The application matches the provided design images:
- Dark-themed login page with geometric logo
- Configuration management panel with cards
- Responsive mobile view
- Modern gradient backgrounds and glassmorphism effects

## Prerequisites

- Node.js (v16 or higher)
- Firebase project with Authentication enabled
- Backend API running (see backend README)

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd codeway-config-frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp env.example .env
```

4. Configure environment variables in `.env`:
```env
# API Configuration
VITE_API_BASE_URL=http://localhost:3000/api

# Firebase Configuration
VITE_FIREBASE_API_KEY=your-firebase-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abcdef123456
```

## Firebase Setup

1. Create a Firebase project at [Firebase Console](https://console.firebase.google.com/)
2. Enable Authentication (Email/Password)
3. Get your Firebase config from Project Settings > General > Your apps
4. Add the config values to your `.env` file

## Development

```bash
npm run dev
```

The application will be available at `http://localhost:5173`

## Build

```bash
npm run build
```

## Preview Production Build

```bash
npm run preview
```

## Project Structure

```
src/
├── components/
│   ├── Header.vue          # Navigation header
│   ├── ConfigCard.vue      # Configuration card component
│   └── AddConfigForm.vue   # Add new config form
├── views/
│   ├── HomeView.vue        # Main dashboard
│   └── SignInView.vue      # Login page
├── stores/
│   ├── auth.ts             # Authentication store
│   └── config.ts           # Configuration store
├── services/
│   └── api.ts              # API service
├── router/
│   └── index.ts            # Vue Router configuration
├── firebase.ts             # Firebase configuration
└── App.vue                 # Root component
```

## Features

### Authentication
- Firebase Email/Password authentication
- Protected routes
- Automatic token management
- Sign out functionality

### Configuration Management
- View all configurations in card format
- Add new configurations
- Edit existing configurations
- Delete configurations
- Conflict prevention with version control

### Country Overrides (Bonus)
- Add country-specific configuration values
- View country overrides in cards
- Remove country overrides

### Responsive Design
- Mobile-first approach
- Tablet and desktop optimized
- Touch-friendly interface

## API Integration

The frontend communicates with the backend API:
- Authentication via Firebase ID tokens
- CRUD operations for configurations
- Real-time updates
- Error handling and retry mechanisms

## Deployment

### Vercel
1. Connect your repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically

### Netlify
1. Connect your repository to Netlify
2. Set environment variables in Netlify dashboard
3. Deploy automatically

### Manual Deployment
1. Build the project: `npm run build`
2. Upload the `dist` folder to your web server
3. Configure environment variables on your server

## Environment Variables

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `VITE_API_BASE_URL` | Backend API URL | Yes | - |
| `VITE_FIREBASE_API_KEY` | Firebase API key | Yes | - |
| `VITE_FIREBASE_AUTH_DOMAIN` | Firebase auth domain | Yes | - |
| `VITE_FIREBASE_PROJECT_ID` | Firebase project ID | Yes | - |
| `VITE_FIREBASE_STORAGE_BUCKET` | Firebase storage bucket | Yes | - |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Firebase messaging sender ID | Yes | - |
| `VITE_FIREBASE_APP_ID` | Firebase app ID | Yes | - |

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

ISC License

## Support

For support, email support@codeway.co or create an issue in the repository.
