# AI Deals Mobile App - Surface Defect Detection

This is the React Native mobile application for surface defect detection.

## Prerequisites

- Node.js (v14 or later)
- Expo CLI
- iOS Simulator (for iOS development) or Android emulator (for Android development)

## Setup and Running

1. Install dependencies:

   ```bash
   npm install
   ```

2. Start the Expo development server:

   ```bash
   npm start
   ```

3. Use the Expo Go app on your device or run in simulator:
   - For iOS: `npm run ios`
   - For Android: `npm run android`

## Features

- Surface defect detection process management
- Part training capabilities
- User authentication with role-based access
- Dashboard with system statistics
- Reports and history tracking
- User management (Admin only)
- Access logs monitoring

## Technology Stack

- React Native
- Expo
- React Navigation
- React Native Paper
- TypeScript
- React Native Vector Icons
- Axios for API calls

## Development

The app follows a standard React Native + Expo structure:

```
src/
├── components/        # Reusable UI components
├── screens/          # Application screens
├── navigation/       # Navigation configuration
├── context/          # React contexts (Auth, etc.)
├── services/         # API services
├── styles/           # Style definitions
├── types/            # TypeScript type definitions
└── utils/            # Utility functions
```

## Authentication

For development, the app uses a simple username-based authentication:

- Usernames containing "admin" → Admin role
- Usernames containing "super" → Supervisor role
- Otherwise → Operator role

## Deployment

Follow Expo's guidelines for publishing to app stores:

1. Configure `app.json` with your app details
2. Build using `expo build` or EAS Build
3. Submit to App Store/Google Play Store

## Notes

This mobile application provides the same core functionality as the web version but optimized for mobile devices with touch-friendly interfaces and native mobile patterns.
