import { Body, Controller, Get, Patch } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { IsOptional, IsString, MaxLength, MinLength, ValidateIf } from 'class-validator';
import { User } from './user.entity';
import { UsersService } from './users.service';

class UpdateProfileDto {
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  school?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  major?: string | null;
}

@Controller('users/me')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Get()
  getProfile(@CurrentUser() user: User) {
    return this.users.getProfile(user.id);
  }

  @Patch()
  updateProfile(@CurrentUser() user: User, @Body() body: UpdateProfileDto) {
    return this.users.updateProfile(user.id, body);
  }
}
