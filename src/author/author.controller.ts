import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Put,
} from '@nestjs/common';
import { AuthorService } from './author.service';
import { AuthorDto } from './dto/author.dto';
import { CreateAuthorDto } from './dto/create-author.dto';

@Controller('author')
export class AuthorController {
  constructor(private readonly authorService: AuthorService) {}

  @Get()
  async getAllAuthors(): Promise<AuthorDto[]> {
    return this.authorService.getAll();
  }

  @Get(':id')
  async getOneAuthor(@Param('id') id: string): Promise<AuthorDto> {
    return this.authorService.getOne(id);
  }

  @Get('tag/:tag')
  async getAuthorByTag(@Param('tag') tag: string): Promise<AuthorDto> {
    return this.authorService.getAuthorByTag(tag);
  }

  @Post()
  async createAuthor(@Body() data: CreateAuthorDto): Promise<AuthorDto> {
    return this.authorService.createAuthor(data);
  }

  @Put(':id')
  async updateAuthor(
    @Param('id') id: string,
    @Body() data: CreateAuthorDto,
  ): Promise<AuthorDto> {
    return this.authorService.updateAuthor(id, data);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deletePlayer(@Param('id') id: string): Promise<void> {
    await this.authorService.deleteAuthor(id);
  }
}
