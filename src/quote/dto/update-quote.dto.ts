import { IsNotEmpty, IsOptional, IsString, IsUUID } from 'class-validator';

export class UpdateQuoteDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  quote?: string;

  @IsOptional()
  @IsUUID()
  authorId?: string;

  @IsOptional()
  @IsUUID()
  bookId?: string;
}
