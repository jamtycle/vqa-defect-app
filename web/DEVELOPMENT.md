# Development Configuration

## API Configuration

By default, the web application runs with **mock data** to prevent network errors when no backend server is available.

### Using Mock Data (Default)

The application automatically uses mock data when:

- `NODE_ENV` is not 'production'
- `REACT_APP_USE_API` is not set to 'true'

You'll see console warnings indicating mock data usage.

### Using Real API

To connect to actual backend services, set the following environment variables:

```bash
# In your .env.local or .env.development file
REACT_APP_USE_API=true
REACT_APP_GRAPHQL_URL=http://localhost:8000/graphql
REACT_APP_API_URL=http://localhost:3000/api
```

### Environment Variables

- `REACT_APP_USE_API`: Set to 'true' to use real API endpoints
- `REACT_APP_GRAPHQL_URL`: GraphQL endpoint URL (default: http://localhost:8000/graphql)
- `REACT_APP_API_URL`: REST API base URL (default: http://localhost:3000/api)
- `PORT`: Development server port (default: 3001)

## Mock Data

The application includes realistic mock data for:

- **Users**: Admin, operator, and supervisor accounts
- **Daily Reports**: Process statistics and metrics
- **Access Logs**: User activity logs
- **Process Data**: Manufacturing process information

## Development Workflow

1. **Start without backend**: `npm start` (uses mock data)
2. **Start with backend**: Set `REACT_APP_USE_API=true` and ensure backend services are running
3. **Check console**: Look for mock data warnings and API connection status

## Troubleshooting

### Network Errors

If you see "Failed to fetch" errors, the application will automatically fall back to mock data in development mode.

### TypeScript Errors

Ensure mock data structures match the type definitions in `src/types/index.ts`.
