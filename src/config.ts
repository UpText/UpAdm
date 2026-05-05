// src/config.ts
declare global {
  interface Window {
    env?: {
      API_URL?: string;
      SERVICE?: string;
      SENTRY_DSN?: string;
      BUILD_VERSION?: string;
    };
  }
}

const vite = (import.meta as any)?.env ?? {};
const cra = (typeof process !== "undefined" ? (process as any).env : {}) ?? {};

export const API_URL =
  window.env?.API_URL ??
  vite.VITE_API_URL ??
  cra.REACT_APP_API_URL ??
  "http://localhost:5092";
export const SERVICE =
  window.env?.SERVICE ?? vite.VITE_SERVICE ?? cra.REACT_APP_SERVICE ?? "dev";
export const SENTRY_DSN =
  window.env?.SENTRY_DSN ??
  vite.VITE_SENTRY_DSN ??
  cra.REACT_APP_SENTRY_DSN ??
  "";
export const BUILD_VERSION =
  window.env?.BUILD_VERSION ??
  vite.VITE_BUILD_VERSION ??
  cra.REACT_APP_BUILD_VERSION ??
  "local";
