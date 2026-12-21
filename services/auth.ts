
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

interface OtpRequestResponse {
  message: string;
  challengeId: string;
  expiresIn: number;
}

interface OtpVerifyResponse {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
}

// Keep the access token in memory only.
let accessToken: string | null = null;

export function getAccessToken(): string | null {
  return accessToken;
}

export function setAccessToken(token: string | null): void {
  accessToken = token;
}

function getApiUrl(path: string): string {
  if (!API_BASE_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured.");
  }

  return `${API_BASE_URL.replace(/\/$/, "")}${path}`;
}

async function getErrorMessage(response: Response): Promise<string> {
  try {
    const data = await response.json();
    return data.message || data.error || "Something went wrong.";
  } catch {
    return "Something went wrong. Please try again.";
  }
}

// Request OTP
export async function requestOtp(): Promise<OtpRequestResponse> {
  const response = await fetch(
    getApiUrl("/api/v1/auth/otp/request"),
    {
      method: "POST",
      credentials: "include",
    }
  );

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  return response.json();
}

// Verify OTP
export async function verifyOtp(
  challengeId: string,
  otp: string
): Promise<OtpVerifyResponse> {
  const response = await fetch(
    getApiUrl("/api/v1/auth/otp/verify"),
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({
        challengeId,
        otp,
      }),
    }
  );

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  const data: OtpVerifyResponse = await response.json();

  if (!data?.accessToken) {
    throw new Error("Authentication token missing from server response.");
  }

  setAccessToken(data.accessToken);

  return data;
}

export async function refreshAccessToken(): Promise<void> {
  // First, obtain a fresh CSRF token.
  const csrfResponse = await fetch(getApiUrl("/api/v1/auth/csrf"), {
    method: "GET",
    credentials: "include",
  });

  if (!csrfResponse.ok) {
    throw new Error("Unable to obtain CSRF token.");
  }

  const { token } = await csrfResponse.json();

  // Then refresh the access token.
  const response = await fetch(getApiUrl("/api/v1/auth/refresh"), {
    method: "POST",
    headers: {
      "X-XSRF-TOKEN": token,
    },
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  const data: OtpVerifyResponse = await response.json();

  setAccessToken(data.accessToken);
}

export async function logout(): Promise<void> {
  try {
    // Only refresh when no in-memory access token is available.
    if (!getAccessToken()) {
      await refreshAccessToken();
    }

    // Obtain a fresh CSRF token.
    const csrfResponse = await fetch(
      getApiUrl("/api/v1/auth/csrf"),
      {
        method: "GET",
        credentials: "include",
      }
    );

    if (!csrfResponse.ok) {
      throw new Error("Unable to obtain CSRF token.");
    }

    const { token }: { token: string } = await csrfResponse.json();

    const accessToken = getAccessToken();

    if (!accessToken) {
      throw new Error("No active access token.");
    }

    // Revoke the server session.
    const response = await fetch(
      getApiUrl("/api/v1/auth/logout"),
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "X-XSRF-TOKEN": token,
        },
        credentials: "include",
      }
    );

    if (!response.ok) {
      throw new Error(await getErrorMessage(response));
    }
  } finally {
    // Always clear the in-memory access token.
    setAccessToken(null);
  }
}