import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, Quote } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateQuoteDto } from './dto/create-quote.dto';
import { GetQuotesQueryDto } from './dto/get-quotes-query.dto';
import { UpdateQuoteDto } from './dto/update-quote.dto';

type QuoteWithRelations = Prisma.QuoteGetPayload<{
  include: { author: true; book: true };
}>;

@Injectable()
export class QuoteService {
  constructor(private readonly prisma: PrismaService) {}

  async getAll(query: GetQuotesQueryDto): Promise<QuoteWithRelations[]> {
    const limit = this.parsePaginationValue(query.limit, 20, 'limit');
    const offset = this.parsePaginationValue(query.offset, 0, 'offset');

    if (limit < 1 || limit > 100) {
      throw new BadRequestException('limit must be between 1 and 100');
    }

    return this.prisma.quote.findMany({
      where: {
        authorId: query.authorId,
        bookId: query.bookId,
      },
      include: { author: true, book: true },
      orderBy: {
        [query.sortBy ?? 'createdAt']: query.sortOrder ?? 'desc',
      },
      take: limit,
      skip: offset,
    });
  }

  async getOne(id: string): Promise<QuoteWithRelations> {
    const quote = await this.prisma.quote.findUnique({
      where: { id },
      include: { author: true, book: true },
    });

    if (!quote) {
      throw new NotFoundException(`Quote with id "${id}" not found`);
    }

    return quote;
  }

  async createQuote(data: CreateQuoteDto): Promise<Quote> {
    try {
      return await this.prisma.quote.create({
        data: {
          quote: data.quote,
          authorId: data.authorId,
          bookId: data.bookId,
        },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2003'
      ) {
        throw new BadRequestException(
          'The specified author or book was not found',
        );
      }
      throw error;
    }
  }

  async updateQuote(id: string, data: UpdateQuoteDto): Promise<Quote> {
    try {
      return await this.prisma.quote.update({
        where: { id },
        data: {
          quote: data.quote,
          authorId: data.authorId,
          bookId: data.bookId,
        },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2025') {
          throw new NotFoundException(`Quote with id "${id}" not found`);
        }
        if (error.code === 'P2003') {
          throw new BadRequestException(
            'The specified author or book was not found',
          );
        }
      }
      throw error;
    }
  }

  async deleteQuote(id: string): Promise<void> {
    try {
      await this.prisma.quote.delete({ where: { id } });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw new NotFoundException(`Quote with id "${id}" not found`);
      }
      throw error;
    }
  }

  async likeQuote(id: string): Promise<Quote> {
    try {
      return await this.prisma.quote.update({
        where: { id },
        data: { likesCount: { increment: 1 } },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw new NotFoundException(`Quote with id "${id}" not found`);
      }
      throw error;
    }
  }

  private parsePaginationValue(
    value: string | undefined,
    defaultValue: number,
    name: string,
  ): number {
    if (value === undefined) {
      return defaultValue;
    }

    const parsed = Number(value);
    if (!Number.isSafeInteger(parsed)) {
      throw new BadRequestException(`${name} must be a safe integer`);
    }
    return parsed;
  }
}
