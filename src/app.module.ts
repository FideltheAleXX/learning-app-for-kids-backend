import { Module } from '@nestjs/common';
import { AuthorModule } from './author/author.module';
import { BookModule } from './book/book.module';
import { QuoteModule } from './quote/quote.module';

@Module({
  imports: [AuthorModule, BookModule, QuoteModule],
  controllers: [],
  providers: [],
})
export class AppModule {}
