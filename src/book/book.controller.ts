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
  Query,
} from '@nestjs/common';
import { BookService } from './book.service';
import { BookDto } from './dto/book.dto';
import { CreateBookDto } from './dto/create-book.dto';
import { GetBooksQueryDto } from './dto/get-books-query.dto';

@Controller('book')
export class BookController {
  constructor(private readonly bookService: BookService) {}

  @Get()
  async getAllBooks(@Query() query: GetBooksQueryDto): Promise<BookDto[]> {
    return this.bookService.getAll(query);
  }

  @Get(':id')
  async getOneBook(@Param('id') id: string): Promise<BookDto> {
    return this.bookService.getOne(id);
  }

  @Get(':id/quotes')
  async getAllQuotes(@Param('id') id: string) {
    return this.bookService.getAllQuotes(id);
  }

  @Post()
  async createBook(@Body() data: CreateBookDto): Promise<BookDto> {
    return this.bookService.createBook(data);
  }

  @Put(':id')
  async updateBook(
    @Param('id') id: string,
    @Body() data: CreateBookDto,
  ): Promise<BookDto> {
    return this.bookService.updateBook(id, data);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteBook(@Param('id') id: string): Promise<void> {
    await this.bookService.deleteBook(id);
  }
}
