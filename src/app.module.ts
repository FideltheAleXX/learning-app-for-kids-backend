import { Module } from '@nestjs/common';
import { AuthorModule } from './author/author.module';
import { BookModule } from './book/book.module';
import { QuoteModule } from './quote/quote.module';
import { PrismaModule } from './prisma/prisma.module';

@Module({
  imports: [PrismaModule, AuthorModule, BookModule, QuoteModule],
  controllers: [],
  providers: [],
})
export class AppModule {}
