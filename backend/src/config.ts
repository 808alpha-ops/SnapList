import { AppError } from './middleware/errorHandler';

type EbayEnvironment = 'PRODUCTION' | 'SANDBOX';
type AiProvider = 'anthropic' | 'openrouter';

function requireEnv(name: string): string {
  const value = process.env[name]?.trim();

  if (!value) {
    throw new AppError(`Missing required environment variable: ${name}`, 500);
  }

  return value;
}

function parseEbayEnvironment(value: string | undefined): EbayEnvironment {
  if (!value) {
    return 'PRODUCTION';
  }

  if (value === 'PRODUCTION' || value === 'SANDBOX') {
    return value;
  }

  throw new AppError('EBAY_ENVIRONMENT must be either PRODUCTION or SANDBOX', 500);
}

function optionalEnv(name: string): string | null {
  const value = process.env[name]?.trim();
  return value ? value : null;
}

function parseAiProvider(value: string | undefined): AiProvider {
  if (!value) {
    return 'anthropic';
  }

  if (value === 'anthropic' || value === 'openrouter') {
    return value;
  }

  throw new AppError('AI_PROVIDER must be either anthropic or openrouter', 500);
}

function getAiConfig() {
  const provider = parseAiProvider(process.env.AI_PROVIDER);
  const anthropicApiKey = optionalEnv('ANTHROPIC_API_KEY');
  const openRouterApiKey = optionalEnv('OPENROUTER_API_KEY');

  if (provider === 'anthropic' && !anthropicApiKey) {
    throw new AppError('Missing required environment variable: ANTHROPIC_API_KEY', 500);
  }

  if (provider === 'openrouter' && !openRouterApiKey) {
    throw new AppError('Missing required environment variable: OPENROUTER_API_KEY', 500);
  }

  return {
    anthropicApiKey,
    openRouterApiKey,
    openRouterBaseUrl: process.env.OPENROUTER_BASE_URL?.trim() || 'https://openrouter.ai/api/v1',
    openRouterModel:
      process.env.OPENROUTER_MODEL?.trim() || 'anthropic/claude-3.5-sonnet',
    openRouterSiteUrl: optionalEnv('OPENROUTER_SITE_URL'),
    openRouterTitle: optionalEnv('OPENROUTER_APP_NAME'),
    provider,
  };
}

const ai = getAiConfig();

export const config = {
  ai,
  ebayClientId: requireEnv('EBAY_CLIENT_ID'),
  ebayClientSecret: requireEnv('EBAY_CLIENT_SECRET'),
  ebayDevId: requireEnv('EBAY_DEV_ID'),
  ebayRedirectUri: requireEnv('EBAY_REDIRECT_URI'),
  ebayEnvironment: parseEbayEnvironment(process.env.EBAY_ENVIRONMENT),
  frontendUrl: process.env.FRONTEND_URL?.trim() || 'http://localhost:5173',
  notificationEmail: requireEnv('NOTIFICATION_EMAIL'),
  port: Number(process.env.PORT ?? 3001),
  resendApiKey: requireEnv('RESEND_API_KEY'),
  sessionSecret: requireEnv('SESSION_SECRET'),
  upcItemDbApiKey: optionalEnv('UPCITEMDB_API_KEY'),
};
