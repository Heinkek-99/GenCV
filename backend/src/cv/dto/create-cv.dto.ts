import { IsNotEmpty, IsString, IsOptional, IsObject } from 'class-validator';

export class CreateCvDto {
  @IsNotEmpty()
  @IsString()
  title!: string;

  @IsNotEmpty()
  @IsObject()
  data!: any;

  @IsOptional()
  @IsString()
  template?: string;
}