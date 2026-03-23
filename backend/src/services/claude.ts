import axios from 'axios';

import { config } from '../config';
import { lookupUpc } from './upcitemdb';
import { CONDITION_MAP } from './ebay-auth';
import type { CaptureResult, IdentifiedItem } from '../types';

type AiGeneratedDraft = Pick<
  IdentifiedItem,
  'brand' | 'category' | 'categoryId' | 'condition' | 'confidence' | 'description' | 'features' | 'model' | 'name' | 'title'
>;

type AnthropicResponse = {
  content?: Array<{
    type: string;
    text?: string;
  }>;
};

type AnthropicMessageContent =
  | {
      text: string;
      type: 'text';
    }
  | {
      source: {
        data: string;
        media_type: string;
        type: 'base64';
      };
      type: 'image';
    };

type OpenRouterResponse = {
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
};

type OpenRouterMessageContent =
  | {
      text: string;
      type: 'text';
    }
  | {
      image_url: {
        url: string;
      };
      type: 'image_url';
    };

function toTitleCase(value: string): string {
  return value
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

function normalizeSearchText(payload: CaptureResult): string {
  if (payload.searchQuery?.trim()) {
    return payload.searchQuery.trim();
  }

  if (payload.barcodeValue?.trim()) {
    return `UPC ${payload.barcodeValue.trim()}`;
  }

  return 'Household item';
}

function inferBrand(text: string): string {
  const [firstWord] = text.split(/\s+/);
  return firstWord ? toTitleCase(firstWord) : 'Unknown Brand';
}

function inferCategory(text: string): { category: string; categoryId: string } {
  const normalized = text.toLowerCase();

  if (normalized.includes('iphone') || normalized.includes('android') || normalized.includes('phone')) {
    return { category: 'Cell Phones & Smartphones', categoryId: '9355' };
  }

  if (normalized.includes('laptop') || normalized.includes('macbook') || normalized.includes('computer')) {
    return { category: 'Laptops & Netbooks', categoryId: '175672' };
  }

  if (normalized.includes('camera') || normalized.includes('lens')) {
    return { category: 'Digital Cameras', categoryId: '31388' };
  }

  if (normalized.includes('console') || normalized.includes('game')) {
    return { category: 'Video Games & Consoles', categoryId: '139971' };
  }

  if (normalized.includes('shirt') || normalized.includes('jacket') || normalized.includes('shoe')) {
    return { category: 'Clothing, Shoes & Accessories', categoryId: '11450' };
  }

  if (normalized.includes('toy') || normalized.includes('figure')) {
    return { category: 'Toys & Hobbies', categoryId: '220' };
  }

  return { category: 'Collectibles', categoryId: '1' };
}

function inferCondition(text: string, mode: CaptureResult['mode']): IdentifiedItem['condition'] {
  const normalized = text.toLowerCase();

  if (normalized.includes('sealed') || normalized.includes('brand new') || normalized.includes('new in box')) {
    return 'NEW';
  }

  if (normalized.includes('open box') || normalized.includes('like new')) {
    return 'LIKE_NEW';
  }

  if (normalized.includes('used') || normalized.includes('preowned') || normalized.includes('pre-owned')) {
    return 'GOOD';
  }

  return mode === 'photo' ? 'GOOD' : 'LIKE_NEW';
}

function normalizeCategory(category: string | undefined, categoryId: string | undefined, sourceText: string): Pick<IdentifiedItem, 'category' | 'categoryId'> {
  const fallback = inferCategory(sourceText);

  if (!category?.trim() || !categoryId?.trim()) {
    return fallback;
  }

  return {
    category: category.trim(),
    categoryId: categoryId.trim(),
  };
}

function normalizeCondition(condition: string | undefined, sourceText: string, mode: CaptureResult['mode']): IdentifiedItem['condition'] {
  if (condition && condition in CONDITION_MAP) {
    return condition as IdentifiedItem['condition'];
  }

  const simplified = condition?.trim().toLowerCase();

  if (simplified === 'excellent') {
    return 'VERY_GOOD';
  }

  if (simplified === 'fair' || simplified === 'poor') {
    return 'ACCEPTABLE';
  }

  return inferCondition(sourceText, mode);
}

function buildFallbackDraft(payload: CaptureResult): AiGeneratedDraft {
  const sourceText = normalizeSearchText(payload);
  const normalized = toTitleCase(sourceText);
  const category = inferCategory(sourceText);
  const condition = inferCondition(sourceText, payload.mode);

  return {
    brand: inferBrand(sourceText),
    category: category.category,
    categoryId: category.categoryId,
    condition,
    confidence: payload.mode === 'photo' ? 'medium' : 'high',
    description: `<p>${normalized} identified from the current SnapList draft flow.</p><ul><li>Review the generated details</li><li>Confirm the category and condition</li><li>Use pricing comps before publishing</li></ul>`,
    features:
      payload.mode === 'barcode'
        ? ['Barcode identified', 'Structured draft', 'Ready for pricing review']
        : ['Structured draft', 'Editable listing details', 'Ready for pricing review'],
    model: payload.barcodeValue ? payload.barcodeValue.trim() : 'Draft Model 01',
    name: normalized,
    title: `${normalized} Ready for Listing`.slice(0, 80),
  };
}

function buildPrompt(payload: CaptureResult): string {
  const fallback = buildFallbackDraft(payload);
  const sourceText = normalizeSearchText(payload);

  return [
    'You are generating structured eBay listing draft data for a desktop listing tool.',
    'Return valid JSON only with keys:',
    'name, brand, model, category, categoryId, condition, confidence, features, title, description.',
    'Rules:',
    '- condition must be one of NEW, LIKE_NEW, VERY_GOOD, GOOD, ACCEPTABLE',
    '- confidence must be one of high, medium, low',
    '- features must be an array of short strings',
    '- title should be under 80 characters',
    '- description must be HTML using simple tags like <p>, <ul>, <li>, and <strong>',
    `Capture mode: ${payload.mode}`,
    `Input text: ${sourceText}`,
    `Fallback category hint: ${fallback.category} (${fallback.categoryId})`,
    payload.barcodeValue ? `Barcode: ${payload.barcodeValue}` : 'Barcode: none',
    payload.imageBase64 ? 'Image provided: yes' : 'Image provided: no',
  ].join('\n');
}

function sanitizeHtmlDescription(description: string): string {
  const trimmed = description.trim();

  if (!trimmed) {
    return '<p>No description available.</p>';
  }

  if (trimmed.includes('<')) {
    return trimmed;
  }

  return `<p>${trimmed}</p>`;
}

function parseGeneratedDraft(content: string, payload: CaptureResult): AiGeneratedDraft {
  const fallback = buildFallbackDraft(payload);
  const sourceText = normalizeSearchText(payload);

  try {
    const parsed = JSON.parse(content) as Partial<AiGeneratedDraft>;
    const normalizedCategory = normalizeCategory(parsed.category, parsed.categoryId, sourceText);

    return {
      brand: parsed.brand?.trim() || fallback.brand,
      category: normalizedCategory.category,
      categoryId: normalizedCategory.categoryId,
      condition: normalizeCondition(parsed.condition, sourceText, payload.mode),
      confidence:
        parsed.confidence && ['high', 'medium', 'low'].includes(parsed.confidence)
          ? parsed.confidence
          : fallback.confidence,
      description: sanitizeHtmlDescription(parsed.description?.trim() || fallback.description),
      features: Array.isArray(parsed.features)
        ? parsed.features.filter((feature): feature is string => typeof feature === 'string' && feature.trim().length > 0)
        : fallback.features,
      model: parsed.model?.trim() || fallback.model,
      name: parsed.name?.trim() || fallback.name,
      title: (parsed.title?.trim() || fallback.title).slice(0, 80),
    };
  } catch {
    return fallback;
  }
}

async function generateWithAnthropic(payload: CaptureResult): Promise<AiGeneratedDraft> {
  const content: AnthropicMessageContent[] = [
    {
      text: buildPrompt(payload),
      type: 'text',
    },
  ];

  if (payload.mode === 'photo' && payload.imageBase64) {
    content.push({
      source: {
        data: payload.imageBase64,
        media_type: 'image/jpeg',
        type: 'base64',
      },
      type: 'image',
    });
  }

  const response = await axios.post<AnthropicResponse>(
    'https://api.anthropic.com/v1/messages',
    {
      max_tokens: 800,
      messages: [
        {
          content,
          role: 'user',
        },
      ],
      model: 'claude-3-5-sonnet-20241022',
    },
    {
      headers: {
        'anthropic-dangerous-direct-browser-access': 'false',
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
        'x-api-key': config.ai.anthropicApiKey,
      },
    },
  );

  const text = response.data.content?.find((item) => item.type === 'text')?.text;
  return parseGeneratedDraft(text || '', payload);
}

async function generateWithOpenRouter(payload: CaptureResult): Promise<AiGeneratedDraft> {
  const content: OpenRouterMessageContent[] = [
    {
      text: buildPrompt(payload),
      type: 'text',
    },
  ];

  if (payload.mode === 'photo' && payload.imageBase64) {
    content.push({
      image_url: {
        url: `data:image/jpeg;base64,${payload.imageBase64}`,
      },
      type: 'image_url',
    });
  }

  const response = await axios.post<OpenRouterResponse>(
    `${config.ai.openRouterBaseUrl}/chat/completions`,
    {
      messages: [
        {
          content,
          role: 'user',
        },
      ],
      model: config.ai.openRouterModel,
      temperature: 0.2,
    },
    {
      headers: {
        Authorization: `Bearer ${config.ai.openRouterApiKey}`,
        'Content-Type': 'application/json',
        ...(config.ai.openRouterSiteUrl ? { 'HTTP-Referer': config.ai.openRouterSiteUrl } : {}),
        ...(config.ai.openRouterTitle ? { 'X-Title': config.ai.openRouterTitle } : {}),
      },
    },
  );

  const text = response.data.choices?.[0]?.message?.content;
  return parseGeneratedDraft(text || '', payload);
}

export async function generateListingCopy(seedText: string): Promise<Pick<IdentifiedItem, 'description' | 'title'>> {
  const generated = await identifyItemWithClaude({
    mode: 'search',
    searchQuery: seedText,
  });

  return {
    description: generated.description,
    title: generated.title,
  };
}

export async function identifyItemWithClaude(payload: CaptureResult): Promise<IdentifiedItem> {
  let generated: AiGeneratedDraft;
  let enrichment = null;

  if (payload.barcodeValue) {
    try {
      enrichment = await lookupUpc(payload.barcodeValue);
    } catch {
      enrichment = null;
    }
  }

  try {
    generated =
      config.ai.provider === 'openrouter'
        ? await generateWithOpenRouter(payload)
        : await generateWithAnthropic(payload);
  } catch {
    generated = buildFallbackDraft(payload);
  }

  return {
    brand: enrichment?.brand || generated.brand,
    category: enrichment?.category || generated.category,
    categoryId: enrichment?.categoryId || generated.categoryId,
    condition: generated.condition,
    confidence: generated.confidence,
    description: enrichment?.description || generated.description,
    features: Array.from(new Set([...(generated.features || []), ...(enrichment?.features || [])])),
    imageBase64: payload.imageBase64,
    model: enrichment?.model || generated.model,
    name: enrichment?.title || generated.name,
    title: (enrichment?.title || generated.title).slice(0, 80),
  };
}
