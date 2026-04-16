/**
 * ENV constants loaded from .env via dotenv in playwright.config.ts
 * Make sure .env files are added to .gitignore and environment variables are set correctly.
 */


export const ENV = {
  email: process.env.USER_EMAIL,
  password: process.env.USER_PASSWORD,
  baseUrl: process.env.BASE_URL,
  favListName: process.env.FAV_LIST_NAME,
};