#!/usr/bin/env node
/**
 * YouTube Summarizer
 * Usage: node index.mjs <youtube-url>
 * 
 * Fetches transcript via Apify and outputs structured data for summarization.
 */

import { ApifyClient } from 'apify-client';
import { config } from 'dotenv';
import { readFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

// Load .env from multiple locations
config({ path: join(__dirname, '.env') });
config({ path: join(process.env.HOME, '.clawdbot', '.env') });

const ACTOR_ID = "1s7eXiaukVuOr4Ueg";

function getClient() {
  let token = process.env.APIFY_API_TOKEN;
  
  // Try reading from config file if not in env
  if (!token) {
    const configPath = join(process.env.HOME, '.config', 'apify', 'api_key');
    if (existsSync(configPath)) {
      token = readFileSync(configPath, 'utf-8').trim();
    }
  }
  
  if (!token) {
    throw new Error("APIFY_API_TOKEN not found in environment or ~/.config/apify/api_key");
  }
  return new ApifyClient({ token });
}

async function fetchVideoData(url) {
  const client = getClient();
  
  const runInput = {
    outputFormat: "textWithTimestamps",
    urls: [url],
    maxRetries: 8,
    channelNameBoolean: true,
    channelIDBoolean: true,
    datePublishedBoolean: true,
    viewCountBoolean: true,
    thumbnailBoolean: true,
    descriptionBoolean: true,
    proxyOptions: {
      useApifyProxy: true,
    },
  };

  console.error(`[YouTube Summarizer] Fetching data for: ${url}`);
  
  const run = await client.actor(ACTOR_ID).call(runInput);
  const { items } = await client.dataset(run.defaultDatasetId).listItems();
  
  if (!items || items.length === 0) {
    throw new Error(`No data returned for URL: ${url}`);
  }
  
  const item = items[0];
  console.error(`[YouTube Summarizer] Fetched: ${item.title || 'Unknown'}`);
  
  return item;
}

function parseApifyResponse(item, url) {
  let datePublished = null;
  if (item.datePublished) {
    try {
      datePublished = new Date(item.datePublished).toISOString();
    } catch (e) {
      // ignore
    }
  }

  const captions = item.captions || [];
  let duration = 0;
  if (captions.length > 0) {
    const lastCaption = captions[captions.length - 1];
    duration = lastCaption.end || 0;
  }

  // Format duration as HH:MM:SS
  const hours = Math.floor(duration / 3600);
  const minutes = Math.floor((duration % 3600) / 60);
  const seconds = Math.floor(duration % 60);
  const durationStr = hours > 0 
    ? `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
    : `${minutes}:${String(seconds).padStart(2, '0')}`;

  // Build transcript with timestamps
  const transcript = captions.map(cap => {
    const t = cap.start || 0;
    const h = Math.floor(t / 3600);
    const m = Math.floor((t % 3600) / 60);
    const s = Math.floor(t % 60);
    const timestamp = h > 0 
      ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
      : `${m}:${String(s).padStart(2, '0')}`;
    return `[${timestamp}] ${cap.text}`;
  }).join('\n');

  return {
    videoId: item.videoId || '',
    url: url,
    title: item.title || '',
    channelName: item.channelName || '',
    channelId: item.channelID || '',
    datePublished,
    viewCount: item.viewCount,
    thumbnail: item.thumbnailUrl,
    description: item.description,
    duration: durationStr,
    durationSeconds: duration,
    language: item.language,
    transcript,
    segmentCount: captions.length,
  };
}

async function main() {
  const url = process.argv[2];
  
  if (!url) {
    console.error('Usage: node index.mjs <youtube-url>');
    process.exit(1);
  }

  try {
    const item = await fetchVideoData(url);
    const parsed = parseApifyResponse(item, url);
    
    // Output as JSON
    console.log(JSON.stringify(parsed, null, 2));
  } catch (error) {
    console.error(JSON.stringify({ error: error.message }));
    process.exit(1);
  }
}

main();
