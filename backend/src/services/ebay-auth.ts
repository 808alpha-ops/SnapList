import crypto from 'node:crypto';

import axios from 'axios';

import { config } from '../config';
import { db } from '../db';
import { AppError } from '../middleware/errorHandler';

export const CONDITION_MAP: Record<string, number> = {
  NEW: 1000,
  LIKE_NEW: 1500,
  VERY_GOOD: 2000,
  GOOD: 2500,
  ACCEPTABLE: 3000,
};

const EBAY_SCOPES = [
  'https://api.ebay.com/oauth/api_scope/sell.inventory',
  'https://api.ebay.com/oauth/api_scope/sell.account',
  'https://api.ebay.com/oauth/api_scope/sell.fulfillment',
];

type StoredTokenRow = {
  access_token: string;
  refresh_token: string;
  expires_at: string;
  updated_at: string;
};

type EbayTokenResponse = {
  access_token: string;
  expires_in: number;
  refresh_token?: string;
  refresh_token_expires_in?: number;
  token_type: string;
  scope?: string;
};

export type EbayAuthStatus = {
  connected: boolean;
  expiresAt: string | null;
  updatedAt: string | null;
};

type EbayStoredToken = {
  accessToken: string;
  refreshToken: string;
  expiresAt: string;
  updatedAt: string;
};

const selectTokenStatement = db.prepare<[], StoredTokenRow>('SELECT access_token, refresh_token, expires_at, updated_at FROM ebay_tokens WHERE id = 1');
const upsertTokenStatement = db.prepare(
  `
    INSERT INTO ebay_tokens (id, access_token, refresh_token, expires_at, updated_at)
    VALUES (1, @access_token, @refresh_token, @expires_at, @updated_at)
    ON CONFLICT(id) DO UPDATE SET
      access_token = excluded.access_token,
      refresh_token = excluded.refresh_token,
      expires_at = excluded.expires_at,
      updated_at = excluded.updated_at
  `,
);

function getEbayIdentityBaseUrl(): string {
  return config.ebayEnvironment === 'SANDBOX'
    ? 'https://auth.sandbox.ebay.com'
    : 'https://auth.ebay.com';
}

function getEbayApiBaseUrl(): string {
  return config.ebayEnvironment === 'SANDBOX'
    ? 'https://api.sandbox.ebay.com'
    : 'https://api.ebay.com';
}

function createCipherKey(): Buffer {
  return crypto.createHash('sha256').update(config.sessionSecret).digest();
}

function encryptSecret(value: string): string {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', createCipherKey(), iv);
  const encrypted = Buffer.concat([cipher.update(value, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();

  return `${iv.toString('base64')}:${tag.toString('base64')}:${encrypted.toString('base64')}`;
}

function decryptSecret(payload: string): string {
  const [iv, tag, encrypted] = payload.split(':');

  if (!iv || !tag || !encrypted) {
    throw new AppError('Stored eBay token could not be decrypted.', 500);
  }

  const decipher = crypto.createDecipheriv(
    'aes-256-gcm',
    createCipherKey(),
    Buffer.from(iv, 'base64'),
  );
  decipher.setAuthTag(Buffer.from(tag, 'base64'));

  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(encrypted, 'base64')),
    decipher.final(),
  ]);

  return decrypted.toString('utf8');
}

function createOauthState(returnTo: string | null): string {
  const payload = JSON.stringify({
    nonce: crypto.randomUUID(),
    returnTo,
    timestamp: Date.now(),
  });
  const encodedPayload = Buffer.from(payload, 'utf8').toString('base64url');
  const signature = crypto
    .createHmac('sha256', config.sessionSecret)
    .update(encodedPayload)
    .digest('base64url');

  return `${encodedPayload}.${signature}`;
}

function parseOauthState(state: string | undefined): { returnTo: string | null } {
  if (!state) {
    throw new AppError('Missing eBay OAuth state.', 400);
  }

  const [encodedPayload, signature] = state.split('.');

  if (!encodedPayload || !signature) {
    throw new AppError('Invalid eBay OAuth state.', 400);
  }

  const expectedSignature = crypto
    .createHmac('sha256', config.sessionSecret)
    .update(encodedPayload)
    .digest('base64url');

  const signaturesMatch = crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(expectedSignature),
  );

  if (!signaturesMatch) {
    throw new AppError('Invalid eBay OAuth state signature.', 400);
  }

  const parsed = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8')) as {
    timestamp?: number;
    returnTo?: string | null;
  };

  if (!parsed.timestamp || Date.now() - parsed.timestamp > 15 * 60 * 1000) {
    throw new AppError('Expired eBay OAuth state.', 400);
  }

  return {
    returnTo: parsed.returnTo ?? null,
  };
}

function buildBasicAuthHeader(): string {
  return Buffer.from(`${config.ebayClientId}:${config.ebayClientSecret}`).toString('base64');
}

function normalizeTokenResponse(tokenResponse: EbayTokenResponse, existingRefreshToken?: string): EbayStoredToken {
  const refreshToken = tokenResponse.refresh_token ?? existingRefreshToken;

  if (!refreshToken) {
    throw new AppError('eBay OAuth response did not include a refresh token.', 502);
  }

  const now = new Date();

  return {
    accessToken: tokenResponse.access_token,
    refreshToken,
    expiresAt: new Date(now.getTime() + tokenResponse.expires_in * 1000).toISOString(),
    updatedAt: now.toISOString(),
  };
}

function loadStoredToken(): EbayStoredToken | null {
  const row = selectTokenStatement.get();

  if (!row) {
    return null;
  }

  return {
    accessToken: decryptSecret(row.access_token),
    refreshToken: decryptSecret(row.refresh_token),
    expiresAt: row.expires_at,
    updatedAt: row.updated_at,
  };
}

function saveStoredToken(token: EbayStoredToken): void {
  upsertTokenStatement.run({
    access_token: encryptSecret(token.accessToken),
    refresh_token: encryptSecret(token.refreshToken),
    expires_at: token.expiresAt,
    updated_at: token.updatedAt,
  });
}

export function getEbayAuthorizationUrl(returnTo: string | null = null): string {
  const url = new URL('/oauth2/authorize', getEbayIdentityBaseUrl());
  url.searchParams.set('client_id', config.ebayClientId);
  url.searchParams.set('redirect_uri', config.ebayRedirectUri);
  url.searchParams.set('response_type', 'code');
  url.searchParams.set('scope', EBAY_SCOPES.join(' '));
  url.searchParams.set('state', createOauthState(returnTo));

  return url.toString();
}

export async function exchangeAuthorizationCode(code: string): Promise<EbayStoredToken> {
  try {
    const response = await axios.post<EbayTokenResponse>(
      `${getEbayApiBaseUrl()}/identity/v1/oauth2/token`,
      new URLSearchParams({
        grant_type: 'authorization_code',
        code,
        redirect_uri: config.ebayRedirectUri,
      }).toString(),
      {
        headers: {
          Authorization: `Basic ${buildBasicAuthHeader()}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      },
    );

    const normalizedToken = normalizeTokenResponse(response.data);
    saveStoredToken(normalizedToken);

    return normalizedToken;
  } catch (error) {
    const message = axios.isAxiosError(error)
      ? error.response?.data?.error_description ?? error.response?.data?.message ?? error.message
      : 'Unknown eBay OAuth error';
    throw new AppError(`Failed to exchange eBay authorization code: ${message}`, 502);
  }
}

export async function refreshStoredEbayToken(): Promise<EbayStoredToken> {
  const storedToken = loadStoredToken();

  if (!storedToken) {
    throw new AppError('eBay seller authorization is required before listing.', 401);
  }

  try {
    const response = await axios.post<EbayTokenResponse>(
      `${getEbayApiBaseUrl()}/identity/v1/oauth2/token`,
      new URLSearchParams({
        grant_type: 'refresh_token',
        refresh_token: storedToken.refreshToken,
        scope: EBAY_SCOPES.join(' '),
      }).toString(),
      {
        headers: {
          Authorization: `Basic ${buildBasicAuthHeader()}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      },
    );

    const refreshedToken = normalizeTokenResponse(response.data, storedToken.refreshToken);
    saveStoredToken(refreshedToken);

    return refreshedToken;
  } catch (error) {
    const message = axios.isAxiosError(error)
      ? error.response?.data?.error_description ?? error.response?.data?.message ?? error.message
      : 'Unknown eBay OAuth refresh error';
    throw new AppError(`Failed to refresh eBay user token: ${message}`, 502);
  }
}

export function getEbayAuthStatus(): EbayAuthStatus {
  const storedToken = loadStoredToken();

  if (!storedToken) {
    return {
      connected: false,
      expiresAt: null,
      updatedAt: null,
    };
  }

  return {
    connected: true,
    expiresAt: storedToken.expiresAt,
    updatedAt: storedToken.updatedAt,
  };
}

export function getPostAuthRedirect(state: string | undefined, success: boolean): string {
  const parsedState = parseOauthState(state);
  const redirectUrl = new URL(parsedState.returnTo || config.frontendUrl, config.frontendUrl);

  redirectUrl.searchParams.set('ebayAuth', success ? 'success' : 'error');

  return redirectUrl.toString();
}

export async function getEbayUserAccessToken(): Promise<string> {
  const storedToken = loadStoredToken();

  if (!storedToken) {
    throw new AppError('eBay seller authorization is required before listing.', 401);
  }

  const now = Date.now();
  const expiresAt = new Date(storedToken.expiresAt).getTime();

  if (Number.isNaN(expiresAt)) {
    throw new AppError('Stored eBay token expiration is invalid.', 500);
  }

  if (expiresAt - now > 60_000) {
    return storedToken.accessToken;
  }

  const refreshedToken = await refreshStoredEbayToken();
  return refreshedToken.accessToken;
}
