
import { createRemoteJWKSet, jwtVerify } from "jose";

const GOOGLE_JWKS = createRemoteJWKSet(
  new URL("https://www.googleapis.com/oauth2/v3/certs")
);

const SESSION_COOKIE = "__Host-toolora_session";
const OAUTH_COOKIE = "__Host-toolora_oauth";

const SESSION_TTL = 7 * 24 * 60 * 60;
const OAUTH_TTL = 10 * 60;

// ==================== SECURITY HELPERS ====================

function randomToken() {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return base64url(bytes);
}

function base64url(bytes) {
  return btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

async function sha256(value) {
  return new Uint8Array(
    await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(value)
    )
  );
}

async function hashToken(value) {
  return Array.from(await sha256(value))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function getCookie(request, name) {
  const cookies = (request.headers.get("Cookie") || "")
    .split(";")
    .map((item) => item.trim())
    .filter((item) => item.startsWith(`${name}=`));

  if (cookies.length !== 1) return null;

  const value = cookies[0].slice(name.length + 1);

  return /^[A-Za-z0-9_-]{43}$/.test(value)
    ? value
    : null;
}

function makeCookie(name, value, maxAge) {
  return `${name}=${value}; Path=/; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Lax`;
}

function securityHeaders() {
  return new Headers({
    "Cache-Control": "no-store",
    "Referrer-Policy": "no-referrer",
    "X-Content-Type-Options": "nosniff"
  });
}

function json(data, status = 200, cookies = []) {
  const headers = securityHeaders();

  headers.set(
    "Content-Type",
    "application/json; charset=utf-8"
  );

  for (const cookie of cookies) {
    headers.append("Set-Cookie", cookie);
  }

  return new Response(JSON.stringify(data), {
    status,
    headers
  });
}

function redirect(location, cookies = []) {
  const headers = securityHeaders();

  headers.set("Location", location);

  for (const cookie of cookies) {
    headers.append("Set-Cookie", cookie);
  }

  return new Response(null, {
    status: 302,
    headers
  });
}

// ==================== GOOGLE LOGIN ====================

async function startGoogleLogin(request, env) {
  const state = randomToken();
  const browserToken = randomToken();
  const nonce = randomToken();
  const verifier = randomToken();

  const challenge = base64url(await sha256(verifier));

  await env.DB.batch([
    env.DB.prepare(`
      DELETE FROM oauth_states
      WHERE expires_at <= unixepoch()
    `),

    env.DB.prepare(`
      INSERT INTO oauth_states (
        state_hash,
        browser_hash,
        code_verifier,
        nonce,
        expires_at
      )
      VALUES (?, ?, ?, ?, unixepoch() + ?)
    `).bind(
      await hashToken(state),
      await hashToken(browserToken),
      verifier,
      nonce,
      OAUTH_TTL
    )
  ]);

  const googleUrl = new URL(
    "https://accounts.google.com/o/oauth2/v2/auth"
  );

  googleUrl.search = new URLSearchParams({
    client_id: env.GOOGLE_CLIENT_ID,
    redirect_uri: env.GOOGLE_REDIRECT_URI,
    response_type: "code",
    scope: "openid email profile",
    state,
    nonce,
    code_challenge: challenge,
    code_challenge_method: "S256",
    prompt: "select_account"
  }).toString();

  return redirect(googleUrl.toString(), [
    makeCookie(OAUTH_COOKIE, browserToken, OAUTH_TTL)
  ]);
}

// ==================== GOOGLE CALLBACK ====================

async function googleCallback(request, env) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");

  const browserToken = getCookie(request, OAUTH_COOKIE);

  if (
    !state ||
    !/^[A-Za-z0-9_-]{43}$/.test(state) ||
    !browserToken
  ) {
    return json({ error: "Invalid OAuth state" }, 400);
  }

  // Consume OAuth state exactly once.
  console.log("AUTH_STEP_1");
  const pending = await env.DB.prepare(`
    DELETE FROM oauth_states
    WHERE state_hash = ?
      AND browser_hash = ?
      AND expires_at > unixepoch()
    RETURNING code_verifier, nonce
  `).bind(
    await hashToken(state),
    await hashToken(browserToken)
  ).first();

  if (!pending) {
    return json({
      error: "Invalid or expired login request"
    }, 400);
  }

  const clearOAuth = makeCookie(OAUTH_COOKIE, "", 0);

  if (url.searchParams.has("error") || !code) {
    return json({
      error: "Google login cancelled"
    }, 400, [clearOAuth]);
  }
  console.log("AUTH_STEP_2");
  const tokenResponse = await fetch(
    "https://oauth2.googleapis.com/token",
    {
      method: "POST",
      redirect: "manual",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded"
      },
      body: new URLSearchParams({
        code,
        client_id: env.GOOGLE_CLIENT_ID,
        client_secret: env.GOOGLE_CLIENT_SECRET,
        redirect_uri: env.GOOGLE_REDIRECT_URI,
        code_verifier: pending.code_verifier,
        grant_type: "authorization_code"
      }),
      signal: AbortSignal.timeout(10000)
    }
  );

  if (!tokenResponse.ok) {
    return json({
      error: "Google authentication failed"
    }, 401, [clearOAuth]);
  }

  const tokens = await tokenResponse.json();

  if (typeof tokens.id_token !== "string") {
    return json({
      error: "Invalid Google token"
    }, 401, [clearOAuth]);
  }

  let payload;

  try {
    const verified = await jwtVerify(tokens.id_token, GOOGLE_JWKS, {
      issuer: [
        "https://accounts.google.com",
        "accounts.google.com"
      ],
      audience: env.GOOGLE_CLIENT_ID,
      algorithms: ["RS256"],
      requiredClaims: ["exp", "iat", "sub", "nonce"],
      maxTokenAge: "10m"
    });

    payload = verified.payload;
  } catch {
    return json({
      error: "Google token verification failed"
    }, 401, [clearOAuth]);
  }

  if (
    payload.nonce !== pending.nonce ||
    payload.aud !== env.GOOGLE_CLIENT_ID ||
    (
      payload.azp !== undefined &&
      payload.azp !== env.GOOGLE_CLIENT_ID
    ) ||
    typeof payload.sub !== "string" ||
    !payload.sub ||
    typeof payload.email !== "string" ||
    !payload.email ||
    payload.email_verified !== true
  ) {
    return json({
      error: "Invalid Google identity"
    }, 403, [clearOAuth]);
  }

  // Google sub is the permanent account identifier.
  const googleSub = payload.sub;
  const email = payload.email;

  const name =
    typeof payload.name === "string"
      ? payload.name
      : null;

  const userId = crypto.randomUUID();
  const guestId = crypto.randomUUID();

  const sessionToken = randomToken();
  const sessionHash = await hashToken(sessionToken);

  const oldToken = getCookie(request, SESSION_COOKIE);

  const oldHash = oldToken
    ? await hashToken(oldToken)
    : "";

  // Account and session changes are atomic.
  console.log("AUTH_STEP_3");
  const results = await env.DB.batch([
    env.DB.prepare(`
      INSERT INTO guests (id)
      SELECT ?
      WHERE NOT EXISTS (
        SELECT 1 FROM users WHERE google_sub = ?
      )
    `).bind(guestId, googleSub),

    env.DB.prepare(`
      INSERT INTO users (
        id,
        google_sub,
        email,
        display_name,
        billing_guest_id
      )
      SELECT ?, ?, ?, ?, ?
      WHERE NOT EXISTS (
        SELECT 1 FROM users WHERE google_sub = ?
      )
    `).bind(
      userId,
      googleSub,
      email,
      name,
      guestId,
      googleSub
    ),

    env.DB.prepare(`
      UPDATE users
      SET email = ?,
          display_name = ?,
          updated_at = unixepoch()
      WHERE google_sub = ?
        AND disabled_at IS NULL
    `).bind(email, name, googleSub),

    env.DB.prepare(`
      UPDATE user_sessions
      SET revoked_at = unixepoch()
      WHERE token_hash = ?
        AND revoked_at IS NULL
        AND EXISTS (
          SELECT 1 FROM users
          WHERE google_sub = ?
            AND disabled_at IS NULL
        )
    `).bind(oldHash, googleSub),

    env.DB.prepare(`
      INSERT INTO user_sessions (
        token_hash,
        user_id,
        expires_at
      )
      SELECT ?, id, unixepoch() + ?
      FROM users
      WHERE google_sub = ?
        AND disabled_at IS NULL
    `).bind(sessionHash, SESSION_TTL, googleSub)
  ]);
  console.log("AUTH_STEP_4");
  if (results[4].meta.changes !== 1) {
    return json({
      error: "Account unavailable"
    }, 403, [clearOAuth]);
  }

  return redirect("/vi/", [
    clearOAuth,
    makeCookie(
      SESSION_COOKIE,
      sessionToken,
      SESSION_TTL
    )
  ]);
}

// ==================== CURRENT USER ====================

async function getCurrentUser(request, env) {
  const sessionToken = getCookie(request, SESSION_COOKIE);

  if (!sessionToken) {
    return json({
      authenticated: false,
      user: null
    });
  }

  const user = await env.DB.prepare(`
    SELECT
      u.id,
      u.email,
      u.display_name
    FROM user_sessions AS s
    INNER JOIN users AS u
      ON s.user_id = u.id
    WHERE s.token_hash = ?
      AND s.expires_at > unixepoch()
      AND s.revoked_at IS NULL
      AND u.disabled_at IS NULL
    LIMIT 1
  `).bind(
    await hashToken(sessionToken)
  ).first();

  if (!user) {
    return json({
      authenticated: false,
      user: null
    }, 200, [
      makeCookie(SESSION_COOKIE, "", 0)
    ]);
  }

  return json({
    authenticated: true,
    user: {
      id: user.id,
      email: user.email,
      name: user.display_name
    }
  });
}

// ==================== LOGOUT ====================

async function logout(request, env) {
  if (
    request.headers.get("Origin") !==
    new URL(env.GOOGLE_REDIRECT_URI).origin
  ) {
    return json({ error: "Forbidden" }, 403);
  }

  const sessionToken = getCookie(request, SESSION_COOKIE);

  if (sessionToken) {
    await env.DB.prepare(`
      UPDATE user_sessions
      SET revoked_at = unixepoch()
      WHERE token_hash = ?
        AND revoked_at IS NULL
    `).bind(
      await hashToken(sessionToken)
    ).run();
  }

  return json({ success: true }, 200, [
    makeCookie(SESSION_COOKIE, "", 0)
  ]);
}

// ==================== WORKER ROUTER ====================

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/health") {
      return json({
        status: "ok",
        service: "Toolora API"
      });
    }

    if (url.pathname.startsWith("/api/auth/")) {
      try {
        if (
          !env.DB ||
          !env.GOOGLE_CLIENT_ID ||
          !env.GOOGLE_CLIENT_SECRET ||
          !env.GOOGLE_REDIRECT_URI
        ) {
          return json({
            error: "Authentication unavailable"
          }, 503);
        }

        const callbackUrl = new URL(
          env.GOOGLE_REDIRECT_URI
        );

        if (
          callbackUrl.protocol !== "https:" ||
          callbackUrl.origin !== url.origin ||
          callbackUrl.pathname !== "/api/auth/google/callback"
        ) {
          return json({ error: "Forbidden" }, 403);
        }

        switch (url.pathname) {
          case "/api/auth/google/start":
            if (request.method === "GET") {
              return await startGoogleLogin(request, env);
            }
            break;

          case "/api/auth/google/callback":
            if (request.method === "GET") {
              return await googleCallback(request, env);
            }
            break;

          case "/api/auth/me":
            if (request.method === "GET") {
              return await getCurrentUser(request, env);
            }
            break;

          case "/api/auth/logout":
            if (request.method === "POST") {
              return await logout(request, env);
            }
            break;

          default:
            return json({ error: "Not found" }, 404);
        }

        return json({ error: "Method not allowed" }, 405);

      } catch {
        console.error("Toolora authentication request failed");

        return json({
          error: "Authentication service error"
        }, 500);
      }
    }

    if (url.pathname.startsWith("/api/")) {
      return json({ error: "Not found" }, 404);
    }

    return env.ASSETS.fetch(request);
  }
};
