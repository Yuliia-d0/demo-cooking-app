import { mkdirSync } from 'node:fs';
import { createApp } from './app';
import { env } from './env';

// Ensure the uploads directory exists before serving.
mkdirSync(env.uploadDir, { recursive: true });

const app = createApp();
app.listen(env.port, () => {
  console.log(`SKLAD API listening on http://localhost:${env.port}`);
  console.log(`Swagger UI:   http://localhost:${env.port}/docs`);
});
