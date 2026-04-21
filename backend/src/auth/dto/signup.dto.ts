import {
  IsEmail,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import { Transform } from 'class-transformer';

export class SignupDto {
  @IsEmail({}, { message: 'Invalid email address.' })
  @Transform(({ value }) =>
    typeof value === 'string' ? value.toLowerCase() : value,
  )
  email: string;

  @IsString()
  @MinLength(3, { message: 'Username must be at least 3 characters.' })
  @MaxLength(15, { message: 'Username must be at most 15 characters.' })
  @Matches(/^[a-zA-Z0-9_]+$/, {
    message: 'Letters, numbers, underscores only',
  })
  @Transform(({ value }) =>
    typeof value === 'string' ? value.toLowerCase() : value,
  )
  username: string;

  @IsString()
  @MinLength(8, { message: 'Password must be at least 8 characters.' })
  password: string;

  @IsString()
  confirmPassword: string;
}
