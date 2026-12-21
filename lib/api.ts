import {
  getAccessToken,
  setAccessToken,
  refreshAccessToken,
} from "@/services/auth";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;
let refreshPromise: Promise<void> | null = null;
let onAuthenticationFailure: (() => void) | null = null;

export function setAuthenticationFailureHandler(
  handler: () => void
): void {
  onAuthenticationFailure = handler;
}

function getApiUrl(path: string): string {
  if (!API_BASE_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured.");
  }

  return `${API_BASE_URL.replace(/\/$/, "")}${path}`;
}

export async function apiRequest(
  path: string,
  options: RequestInit = {}
): Promise<Response> {
  let token = getAccessToken();

  if (!token) {
    await refreshAccessTokenOnce();
    token = getAccessToken();
  }

  if (!token) {
    throw new Error("Authentication required.");
  }

    const method = (options.method ?? "GET").toUpperCase();

    let csrfToken = ["POST", "PUT", "PATCH", "DELETE"].includes(method)
        ? await getCsrfToken()
        : null;

    const sendRequest = (accessToken: string) => {
        const headers = new Headers(options.headers);

        headers.set("Authorization", `Bearer ${accessToken}`);

        if (csrfToken) {
            headers.set("X-XSRF-TOKEN", csrfToken);
        }

        return fetch(getApiUrl(path), {
        ...options,
        headers,
        credentials: "include",
        });
    };

  let response = await sendRequest(token);

  // Retry once if the access token has expired.
  if (response.status === 401) {
    await refreshAccessTokenOnce();

    if (csrfToken) {
        csrfToken = await getCsrfToken();
    }

    const newToken = getAccessToken();

    if (!newToken) {
      throw new Error("Authentication required.");
    }

    response = await sendRequest(newToken);
  }

  return response;
}

async function getCsrfToken(): Promise<string> {
  const response = await fetch(getApiUrl("/api/v1/auth/csrf"), {
    method: "GET",
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error("Unable to obtain CSRF token.");
  }

  const data: { token: string } = await response.json();

  return data.token;
}

async function refreshAccessTokenOnce(): Promise<void> {
  if (!refreshPromise) {
    refreshPromise = refreshAccessToken()
      .catch((error) => {
        setAccessToken(null);
        onAuthenticationFailure?.();
        throw error;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
}