# Deployment

## API service

Deploy the `backend` directory with Node.js 20 or newer. Install with `npm ci` and start with `npm start`. The service must be configured with:

- `MONGODB_URI`: a persistent MongoDB connection string
- `JWT_SECRET`: a randomly generated value of at least 32 characters
- `NODE_ENV=production`
- `CORS_ORIGIN`: the exact public frontend origin (comma-separated if required)
- `PORT`: supplied by the hosting platform or set explicitly

The API fails startup if the database is missing/unreachable or the JWT secret is too short. It does not silently switch to in-memory storage.

## Frontend

Build the `frontend` directory with `npm ci` and `npm run build`. Host the generated `dist` directory on a static web host. Configure `VITE_API_BASE_URL` at build time to the API URL with the `/api/v1` prefix when the API is on a different origin. Configure `CORS_ORIGIN` on the API to match the frontend URL.

For a same-origin deployment, configure the web server to serve the frontend and proxy `/api/` to the backend. The frontend defaults to `/api/v1` outside local Vite development.

## Local run

See the root [README](./README.md) for setup and test commands.
