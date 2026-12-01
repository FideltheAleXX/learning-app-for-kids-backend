import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const QUOTES_PER_BOOK = 10;
const MIN_WORDS = 6;
const MAX_WORDS = 40;
const MAX_CHARACTERS = 240;
const GUTENBERG_REQUEST_DELAY_MS = 1000;

interface AuthorBook {
  author: string;
  book: string;
  gutenbergId: number;
}

interface QuoteCandidate {
  quote: string;
  book: string;
  author: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function parseCatalog(raw: string): AuthorBook[] {
  const parsed: unknown = JSON.parse(raw);

  if (!Array.isArray(parsed) || parsed.length === 0) {
    throw new Error('authors.json must contain a non-empty array.');
  }

  const books: AuthorBook[] = [];

  for (const [authorIndex, entry] of parsed.entries()) {
    if (
      !isRecord(entry) ||
      typeof entry.name !== 'string' ||
      !Array.isArray(entry.book) ||
      entry.book.length === 0
    ) {
      throw new Error(`Invalid author entry at index ${authorIndex}.`);
    }

    for (const [bookIndex, book] of entry.book.entries()) {
      if (
        !isRecord(book) ||
        typeof book.title !== 'string' ||
        typeof book.gutenbergId !== 'number' ||
        !Number.isSafeInteger(book.gutenbergId) ||
        book.gutenbergId < 1
      ) {
        throw new Error(
          `Invalid book at authors[${authorIndex}].book[${bookIndex}]: expected title and positive gutenbergId.`,
        );
      }

      books.push({
        author: entry.name,
        book: book.title,
        gutenbergId: book.gutenbergId,
      });
    }
  }

  return books;
}

function extractBookBody(text: string, gutenbergId: number): string {
  const startMarker =
    /^\*\*\* START OF (?:THE|THIS) PROJECT GUTENBERG EBOOK.*$/im;
  const endMarker = /^\*\*\* END OF (?:THE|THIS) PROJECT GUTENBERG EBOOK.*$/im;
  const start = startMarker.exec(text);

  if (!start || start.index === undefined) {
    throw new Error(
      `Could not find Project Gutenberg start marker in ebook ${gutenbergId}.`,
    );
  }

  const bodyStart = start.index + start[0].length;
  const body = text.slice(bodyStart);
  const end = endMarker.exec(body);

  if (!end || end.index === undefined) {
    throw new Error(
      `Could not find Project Gutenberg end marker in ebook ${gutenbergId}.`,
    );
  }

  return body.slice(0, end.index);
}

function extractSentences(text: string): string[] {
  const sentencePattern = /[^.!?]+[.!?]+(?:["'’”)]*)/g;
  const sentences: string[] = [];
  const seen = new Set<string>();
  let match: RegExpExecArray | null;

  while ((match = sentencePattern.exec(text)) !== null) {
    const sentence = match[0].replace(/\s+/g, ' ').trim();
    const wordCount = sentence.split(/\s+/).filter(Boolean).length;
    const key = sentence.toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');

    if (
      wordCount < MIN_WORDS ||
      wordCount > MAX_WORDS ||
      sentence.length > MAX_CHARACTERS ||
      seen.has(key)
    ) {
      continue;
    }

    seen.add(key);
    sentences.push(sentence);
  }

  return sentences;
}

function selectQuotes(
  sentences: string[],
  book: string,
  author: string,
): QuoteCandidate[] {
  if (sentences.length < QUOTES_PER_BOOK) {
    throw new Error(
      `Not enough suitable sentences in "${book}" by ${author}: found ${sentences.length}, need ${QUOTES_PER_BOOK}.`,
    );
  }

  return Array.from({ length: QUOTES_PER_BOOK }, (_, index) => {
    const sentenceIndex = Math.floor(
      ((index + 1) * sentences.length) / (QUOTES_PER_BOOK + 1),
    );

    return {
      quote: sentences[sentenceIndex],
      book,
      author,
    };
  });
}

async function fetchEbook(gutenbergId: number): Promise<string> {
  const url = `https://www.gutenberg.org/cache/epub/${gutenbergId}/pg${gutenbergId}.txt`;
  const response = await fetch(url, {
    headers: {
      'User-Agent': 'KidsTwitterQuoteCollector/0.1 (manual quote collection)',
    },
    signal: AbortSignal.timeout(30_000),
  });

  if (!response.ok) {
    throw new Error(
      `Project Gutenberg returned HTTP ${response.status} for ebook ${gutenbergId}.`,
    );
  }

  return response.text();
}

function delay(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

async function main(): Promise<void> {
  const dataDirectory = path.resolve(process.cwd(), 'prisma', 'data');
  const authorsPath = path.join(dataDirectory, 'authors.json');
  const outputPath = path.join(dataDirectory, 'quote-candidates.json');
  const authorsData = await readFile(authorsPath, 'utf8');
  const books = parseCatalog(authorsData);
  const candidates: QuoteCandidate[] = [];

  for (const [index, book] of books.entries()) {
    console.log(`Fetching "${book.book}" by ${book.author}...`);
    const text = await fetchEbook(book.gutenbergId);
    const body = extractBookBody(text, book.gutenbergId);
    candidates.push(
      ...selectQuotes(extractSentences(body), book.book, book.author),
    );

    if (index < books.length - 1) {
      await delay(GUTENBERG_REQUEST_DELAY_MS);
    }
  }

  await writeFile(
    outputPath,
    `${JSON.stringify(candidates, null, 2)}\n`,
    'utf8',
  );
  console.log(
    `Saved ${candidates.length} quote candidates to ${path.relative(process.cwd(), outputPath)}.`,
  );
}

main().catch((error: unknown) => {
  console.error('Quote collection failed:', error);
  process.exitCode = 1;
});
