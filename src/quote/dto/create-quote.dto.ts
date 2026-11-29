import { IsNotEmpty, IsString, IsUUID } from 'class-validator';

export class CreateQuoteDto {
  @IsString()
  @IsNotEmpty()
  quote!: string;

  @IsUUID()
  authorId!: string;

  @IsUUID()
  bookId!: string;
}
