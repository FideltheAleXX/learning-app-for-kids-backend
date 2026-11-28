import { Injectable, NotFoundException } from '@nestjs/common';
import { Book, Prisma, Quote } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookDto } from './dto/create-book.dto';
import { BookDto } from './dto/book.dto';
import { GetBooksQueryDto } from './dto/get-books-query.dto';

@Injectable()
export class BookService {
  constructor(private readonly prisma: PrismaService) {}

  async getAll(query: GetBooksQueryDto): Promise<BookDto[]> {
    const books = await this.prisma.book.findMany({
      where: query.authorId
        ? { authors: { some: { id: query.authorId } } }
        : undefined,
      orderBy: { createdAt: 'desc' },
    });
    return books.map((book) => this.toDto(book));
  }

  async getOne(id: string): Promise<BookDto> {
    const book = await this.prisma.book.findUnique({ where: { id } });

    if (!book) {
      throw new NotFoundException(`Book with id "${id}" not found`);
    }

    return this.toDto(book);
  }

  async getAllQuotes(id: string): Promise<Quote[]> {
    const book = await this.prisma.book.findUnique({
      where: { id },
      include: { quotes: { orderBy: { createdAt: 'desc' } } },
    });

    if (!book) {
      throw new NotFoundException(`Book with id "${id}" not found`);
    }

    return book.quotes;
  }

  async createBook(data: CreateBookDto): Promise<BookDto> {
    const book = await this.prisma.book.create({
      data: { title: data.title },
    });
    return this.toDto(book);
  }

  async updateBook(id: string, data: CreateBookDto): Promise<BookDto> {
    try {
      const book = await this.prisma.book.update({
        where: { id },
        data: { title: data.title },
      });
      return this.toDto(book);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw new NotFoundException(`Book with id "${id}" not found`);
      }
      throw error;
    }
  }

  async deleteBook(id: string): Promise<void> {
    try {
      await this.prisma.book.delete({ where: { id } });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw new NotFoundException(`Book with id "${id}" not found`);
      }
      throw error;
    }
  }

  private toDto(book: Book): BookDto {
    return {
      id: book.id,
      title: book.title,
      publishedAt: book.publishedAt,
    };
  }
}
