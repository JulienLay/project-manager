import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterAll, afterEach, beforeAll } from 'vitest';
import { server } from './server';

// Démarre le serveur avant tous les tests
beforeAll(() => {
    server.listen({ onUnhandledFrame: 'error' });
});

// Nettoie après chaque test
afterEach(() => {
    cleanup();
    server.resetHandlers();
});

// Arrête le serveur après tous les tests
afterAll(() => {
    server.close();
});