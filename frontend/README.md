# Frontend

React and TypeScript frontend for the Project Manager application.

## Technologies

- React
- TypeScript
- Vite
- React Router
- Vitest
- React Testing Library
- Mock Service Worker (MSW)

## Development

From the `frontend` directory:

```bash
npm install
npm run dev
```

The development server starts at `http://localhost:5173`.

The Vite development server proxies `/api` requests to the backend at `http://localhost:8080`.

## Tests

Run the test suite:

```bash
npm run test:run
```

## Production build

```bash
npm run build
```

The generated application is available in the `dist` directory.

In Docker, the production build is served by Nginx.
