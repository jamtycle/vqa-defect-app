# Smart Detection - Surface Defect Detection System

## Features

- **User Authentication**: Secure login with role-based access (Admin, Supervisor, Operator)
- **Dashboard**: Visual overview of system status and performance metrics
- **Process Management**: Start, monitor, and control defect detection processes
- **Process History**: Review past detection runs with detailed information
- **Part Training**: Manage and train detection for different part types
- **Reports**: Generate and view daily performance reports
- **User Management**: Add, edit, and manage system users (Admin only)
- **Access Logs**: Monitor system access for security and audit purposes

## Technology Stack

- **Frontend**: React.js
- **UI Library**: Material UI (@mui/material)
- **Routing**: React Router DOM
- **Styling**: CSS
- **HTTP Requests**: Axios
- **Date Handling**: date-fns
- **Bundler**: Webpack

## Getting Started

### Prerequisites

- Node.js (v16+)
- npm or yarn

### Installation

1. Clone the repository:

   ```
   git clone [repository-url]
   cd [repository-directory]
   ```

2. Install dependencies:

   ```
   npm install
   ```

3. Start the development server:

   ```
   npm run web
   ```

4. Open your browser and navigate to:
   ```
   http://localhost:3002
   ```

## Project Structure

```
src/
├── web-app/               # React web application
│   ├── components/        # Reusable UI components
│   ├── screens/           # Application screens/pages
│   ├── App.js             # Main application component
│   ├── index.js           # Entry point
│   └── *.css              # CSS styling files
├── [other directories]    # Additional project files
public/                    # Static assets
webpack.config.js          # Webpack configuration
package.json               # Project dependencies and scripts
```

## Development

### Available Scripts

- **npm run web**: Starts the development server
- **npm run build**: Builds the app for production
- **npm start**: Alias for npm run web

### Login Credentials

For development and testing, you can use any username. The system will assign a role based on the username:

- If username contains "admin" → Admin role
- If username contains "super" → Supervisor role
- Otherwise → Operator role
