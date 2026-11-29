import { IsIn, IsOptional, IsString, IsUUID, Matches } from 'class-validator';

export class GetQuotesQueryDto {
  @IsOptional()
  @IsString()
  @IsUUID()
  authorId?: string;

  @IsOptional()
  @IsString()
  @IsUUID()
  bookId?: string;

  @IsOptional()
  @IsIn(['createdAt', 'likesCount'])
  sortBy?: 'createdAt' | 'likesCount';

  @IsOptional()
  @IsIn(['asc', 'desc'])
  sortOrder?: 'asc' | 'desc';

  @IsOptional()
  @Matches(/^(0|[1-9]\d*)$/)
  limit?: string;

  @IsOptional()
  @Matches(/^(0|[1-9]\d*)$/)
  offset?: string;
}
