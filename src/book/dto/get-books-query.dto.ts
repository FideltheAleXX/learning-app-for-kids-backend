import { IsOptional, IsString, IsUUID } from 'class-validator';

export class GetBooksQueryDto {
  @IsOptional()
  @IsString()
  @IsUUID()
  authorId?: string;
}
