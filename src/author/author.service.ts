import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Author, Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAuthorDto } from './dto/create-author.dto';
import { AuthorDto } from './dto/author.dto';

@Injectable()
export class AuthorService {
  constructor(private readonly prisma: PrismaService) {}

  async getAll(): Promise<AuthorDto[]> {
    const authors = await this.prisma.author.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return authors.map((author) => this.toDto(author));
  }

  async getOne(id: string): Promise<AuthorDto> {
    const author = await this.prisma.author.findUnique({
      where: { id },
    });

    if (!author) {
      throw new NotFoundException(`Author with id "${id}" not found`);
    }

    return this.toDto(author);
  }

  async getAuthorByTag(tag: string): Promise<AuthorDto> {
    const author = await this.prisma.author.findUnique({
      where: { tag },
    });

    if (!author) {
      throw new NotFoundException(`Author with tag "${tag}" not found`);
    }

    return this.toDto(author);
  }

  async createAuthor(data: CreateAuthorDto): Promise<AuthorDto> {
    try {
      const author = await this.prisma.author.create({
        data: {
          name: data.name,
          tag: data.tag,
          bio: data.bio,
          avatarUrl: data.avatarUrl,
          birthday: new Date(data.birthday),
        },
      });
      return this.toDto(author);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          `Author with tag "${data.tag}" already exists`,
        );
      }
      throw error;
    }
  }

  async updateAuthor(id: string, data: CreateAuthorDto): Promise<AuthorDto> {
    try {
      const author = await this.prisma.author.update({
        where: { id },
        data: {
          name: data.name,
          tag: data.tag,
          bio: data.bio,
          avatarUrl: data.avatarUrl,
          birthday: new Date(data.birthday),
        },
      });
      return this.toDto(author);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2025') {
          throw new NotFoundException(`Author with id "${id}" not found`);
        }
        if (error.code === 'P2002') {
          throw new ConflictException(
            `Author with tag "${data.tag}" already exists`,
          );
        }
      }
      throw error;
    }
  }

  async deleteAuthor(id: string): Promise<void> {
    try {
      await this.prisma.author.delete({
        where: { id },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2025') {
          throw new NotFoundException(`Author with id "${id}" not found`);
        }
        if (error.code === 'P2003') {
          throw new ConflictException(
            'Cannot delete author who still has quotes',
          );
        }
      }
      throw error;
    }
  }

  private toDto(author: Author): AuthorDto {
    return {
      id: author.id,
      name: author.name,
      tag: author.tag,
      bio: author.bio ?? '',
      avatarUrl: author.avatarUrl,
      birthday: author.birthday,
    };
  }
}
