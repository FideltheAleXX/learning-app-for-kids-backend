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
import { QuoteService } from './quote.service';
import { CreateQuoteDto } from './dto/create-quote.dto';
import { GetQuotesQueryDto } from './dto/get-quotes-query.dto';
import { UpdateQuoteDto } from './dto/update-quote.dto';

@Controller('quote')
export class QuoteController {
  constructor(private readonly quoteService: QuoteService) {}

  @Get()
  async getAllQuotes(@Query() query: GetQuotesQueryDto) {
    return this.quoteService.getAll(query);
  }

  @Get(':id')
  async getOneQuote(@Param('id') id: string) {
    return this.quoteService.getOne(id);
  }

  @Post()
  async createQuote(@Body() data: CreateQuoteDto) {
    return this.quoteService.createQuote(data);
  }

  @Put(':id')
  async updateQuote(@Param('id') id: string, @Body() data: UpdateQuoteDto) {
    return this.quoteService.updateQuote(id, data);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteQuote(@Param('id') id: string): Promise<void> {
    await this.quoteService.deleteQuote(id);
  }

  @Post(':id/like')
  async likeQuote(@Param('id') id: string) {
    return this.quoteService.likeQuote(id);
  }
}
