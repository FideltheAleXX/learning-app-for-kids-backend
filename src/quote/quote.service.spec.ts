import { Test, TestingModule } from '@nestjs/testing';
import { QuoteService } from './quote.service';
import { PrismaService } from '../prisma/prisma.service';

describe('QuoteService', () => {
  let service: QuoteService;
  const prisma = {
    quote: {
      findMany: jest.fn(),
      update: jest.fn(),
    },
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [QuoteService, { provide: PrismaService, useValue: prisma }],
    }).compile();

    service = module.get<QuoteService>(QuoteService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('filters, sorts, and paginates the quote feed', async () => {
    prisma.quote.findMany.mockResolvedValue([]);

    await service.getAll({
      authorId: '00000000-0000-4000-8000-000000000001',
      sortBy: 'likesCount',
      sortOrder: 'asc',
      limit: '10',
      offset: '20',
    });

    expect(prisma.quote.findMany).toHaveBeenCalledWith({
      where: {
        authorId: '00000000-0000-4000-8000-000000000001',
        bookId: undefined,
      },
      include: { author: true, book: true },
      orderBy: { likesCount: 'asc' },
      take: 10,
      skip: 20,
    });
  });

  it('increments likes atomically', async () => {
    prisma.quote.update.mockResolvedValue({ id: 'quote-id', likesCount: 1 });

    await service.likeQuote('quote-id');

    expect(prisma.quote.update).toHaveBeenCalledWith({
      where: { id: 'quote-id' },
      data: { likesCount: { increment: 1 } },
    });
  });
});
