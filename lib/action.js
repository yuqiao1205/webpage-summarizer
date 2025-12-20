'use server';

import axios from 'axios';
import puppeteer from 'puppeteer';
import { Readability } from '@mozilla/readability';
import { JSDOM } from 'jsdom';
import OpenAI from 'openai';

import { normalizeRequestedModel } from './llmModels';

const openai = new OpenAI({
  apiKey: process.env.OPENROUTER_API_KEY,
  baseURL: "https://openrouter.ai/api/v1",
});

async function fetchHtml(url) {
  try {
    // Try axios first for static pages
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; URL-Summary-Bot/1.0)',
      },
      timeout: 10000,
    });
    return response.data;
  } catch (error) {
    console.log('Axios failed, trying Puppeteer:', error.message);
    // Fallback to Puppeteer for dynamic content
    const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });
    const page = await browser.newPage();
    await page.setUserAgent('Mozilla/5.0 (compatible; URL-Summary-Bot/1.0)');
    await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });
    const content = await page.content();
    await browser.close();
    return content;
  }
}

function extractContent(html, url) {
  const dom = new JSDOM(html, { url });
  const reader = new Readability(dom.window.document);
  const article = reader.parse();
  return article ? article.textContent : '';
}

function normalizeRequestedLanguage(requestedLanguage) {
  if (requestedLanguage === 'en') return 'en';
  return 'zh';
}

async function generateSummary(text, requestedModel, requestedLanguage) {
  const language = normalizeRequestedLanguage(requestedLanguage);
  const languageLabel = language === 'en' ? 'English' : 'Chinese';
  const prompt = `Please provide a concise summary of the following text in ${languageLabel}:\n\n${text}`;

  // Keep the request bounded to reduce the chance of provider-side truncation.
  const response = await openai.chat.completions.create({
    model: normalizeRequestedModel(requestedModel),
    messages: [{ role: 'user', content: prompt }],
    max_tokens: 500,
  });
  return response.choices?.[0]?.message?.content?.trim() || '';
}

function toFriendlyProviderError(error) {
  const status = error?.status ?? error?.response?.status;

  if (status === 429) {
    return 'Rate limit reached from the LLM provider. Please wait a moment and try again.';
  }
  if (status === 401 || status === 403) {
    return 'LLM provider authentication failed. Please check server API credentials.';
  }
  if (status >= 500) {
    return 'The LLM provider is currently unavailable. Please try again later.';
  }

  return error?.message || 'Failed to generate summary.';
}

export async function summarizeUrl(url, requestedModel, requestedLanguage) {
  try {
    const html = await fetchHtml(url);
    const content = extractContent(html, url);
    if (!content) {
      throw new Error('Unable to extract content from the page');
    }

    const summary = await generateSummary(content, requestedModel, requestedLanguage);
    if (!summary) {
      throw new Error('The LLM returned an empty summary. Please try a different model.');
    }
    return { summary };
  } catch (error) {
    return { error: toFriendlyProviderError(error) };
  }
}

export async function summarizeText(text, requestedModel, requestedLanguage) {
  try {
    if (!text || text.trim().length < 100) {
      throw new Error('Text must be at least 100 characters long');
    }

    const summary = await generateSummary(text.trim(), requestedModel, requestedLanguage);
    if (!summary) {
      throw new Error('The LLM returned an empty summary. Please try a different model.');
    }
    return { summary };
  } catch (error) {
    return { error: toFriendlyProviderError(error) };
  }
}
