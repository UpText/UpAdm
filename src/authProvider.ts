// src/authProvider.ts
import { API_URL } from "./config";

const ensureTrailingSlash = (url: string) => (url.endsWith("/") ? url : `${url}/`);

const pickToken = (auth: any) =>
  auth?.token ??
  auth?.accessToken ??
  auth?.access_token ??
  auth?.jwt ??
  auth?.idToken ??
  null;

const authProvider = {
  // POST your credentials, store tokens/user in storage or cookies
  async login({
    username,
    password,
    service,
  }: {
    username: string;
    password: string;
    service: string;
  }) {
    const baseUrl = ensureTrailingSlash(API_URL);
    const normalizedService = service.trim();
    const res = await fetch(`${baseUrl}${normalizedService}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    if (!res.ok) throw new Error("Invalid credentials");
    const rawAuth = await res.json();
    const auth = { ...rawAuth, token: pickToken(rawAuth) };
    localStorage.setItem("auth", JSON.stringify(auth));
    localStorage.setItem("service", normalizedService);
  },

  // Called on navigation to guard routes
  async checkAuth() {
    return localStorage.getItem("auth") ? Promise.resolve() : Promise.reject();
  },

  // Called when a dataProvider call returns an error
  async checkError(error: { status?: number }) {
    const s = error?.status;
    if (s === 401 || s === 403) {
      localStorage.removeItem("auth");
      return Promise.reject();
    }
    return Promise.resolve();
  },

  // Log out
  async logout() {
    localStorage.removeItem("auth");
  },

  // Optional: user identity for the app bar avatar/name
  async getIdentity() {
    const auth = JSON.parse(localStorage.getItem("auth") || "{}");
    return {
      id: auth.user?.id,
      fullName: auth.user?.name,
      avatar: auth.user?.avatar,
    };
  },

  // Optional: roles/permissions
  async getPermissions() {
    const auth = JSON.parse(localStorage.getItem("auth") || "{}");
    return auth.user?.role ?? "user";
  },
};

export default authProvider;
