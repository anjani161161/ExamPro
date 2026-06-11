const dotenv = require('dotenv');
const { z } = require('zod');

let loaded = false;

function loadEnv() {
  if (loaded) return;
  loaded = true;

  dotenv.config();

  const schema = z.object({
    NODE_ENV: z.string().optional().default('development'),
    PORT: z.string().optional(),
    MONGODB_URI: z.string().min(1),
    JWT_SECRET: z.string().min(1),
    JWT_EXPIRES_IN: z.string().optional().default('7d'),
    CORS_ORIGIN: z.string().optional().default('http://localhost:5173')
  });

  const parsed = schema.safeParse(process.env);
  if (!parsed.success) {
    // eslint-disable-next-line no-console
    console.error('Invalid environment variables:', parsed.error.flatten().fieldErrors);
    throw new Error('Environment validation failed');
  }

  process.env.MONGODB_URI = parsed.data.MONGODB_URI;
  process.env.JWT_SECRET = parsed.data.JWT_SECRET;
  process.env.JWT_EXPIRES_IN = parsed.data.JWT_EXPIRES_IN;
  process.env.CORS_ORIGIN = parsed.data.CORS_ORIGIN;
  process.env.NODE_ENV = parsed.data.NODE_ENV;
  process.env.PORT = parsed.data.PORT;
}

module.exports = { loadEnv };

