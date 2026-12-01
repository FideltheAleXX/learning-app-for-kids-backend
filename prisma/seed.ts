import 'dotenv/config';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client';

interface SeedAuthorEntry {
  id: number;
  name: string;
  book: { title: string; published?: string }[];
  tag: string;
  time?: string;
  level?: string;
  quote?: string;
  birthday: string;
}

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});

const prisma = new PrismaClient({ adapter });

async function main() {
  const dataPath = path.join(__dirname, 'data', 'authors.json');
  const rawData = fs.readFileSync(dataPath, 'utf-8');
  const entries = JSON.parse(rawData) as SeedAuthorEntry[];

  for (const entry of entries) {
    const bookTitle = entry.book[0].title;

    const author = await prisma.author.upsert({
      where: { tag: entry.tag },
      update: {
        name: entry.name,
      },
      create: {
        name: entry.name,
        tag: entry.tag,
        avatarUrl: `https://api.dicebear.com/9.x/thumbs/svg?seed=${encodeURIComponent(entry.tag)}`,
        birthday: new Date(entry.birthday),
      },
    });

    let book = await prisma.book.findFirst({
      where: {
        title: bookTitle,
        authors: {
          some: { id: author.id },
        },
      },
    });

    if (!book) {
      book = await prisma.book.create({
        data: {
          title: bookTitle,
          authors: {
            connect: { id: author.id },
          },
        },
      });
    }

    if (entry.quote?.trim()) {
      const existingQuote = await prisma.quote.findFirst({
        where: {
          quote: entry.quote,
          authorId: author.id,
          bookId: book.id,
        },
      });

      if (!existingQuote) {
        await prisma.quote.create({
          data: {
            quote: entry.quote,
            authorId: author.id,
            bookId: book.id,
          },
        });
      }
    }
  }

  console.log(`Seeded ${entries.length} authors and books.`);
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
