import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Prisma } from '../generated/prisma/client';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { SignupDto } from './dto/signup.dto';

type PublicUser = {
  id: string;
  email: string;
  username: string;
  displayName: string | null;
};

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  async signup(dto: SignupDto): Promise<{ user: PublicUser }> {
    if (dto.password !== dto.confirmPassword) {
      throw new BadRequestException({
        error: 'Passwords do not match.',
        field: 'confirmPassword',
      });
    }

    const hash = await bcrypt.hash(dto.password, 10);

    try {
      const user = await this.prisma.user.create({
        data: {
          email: dto.email,
          username: dto.username,
          password: hash,
          displayName: dto.username,
        },
        select: {
          id: true,
          email: true,
          username: true,
          displayName: true,
        },
      });
      return { user };
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
        const meta = JSON.stringify(e.meta ?? {});
        if (meta.includes('email')) {
          throw new ConflictException({ error: 'Email already registered.' });
        }
        if (meta.includes('username')) {
          throw new ConflictException({ error: 'Username already taken.' });
        }
        throw new ConflictException({ error: 'Duplicate value.' });
      }
      throw e;
    }
  }

  async login(
    dto: LoginDto,
  ): Promise<{ accessToken: string; user: PublicUser }> {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (!user) throw new UnauthorizedException({ error: 'Invalid email or password.' });

    const ok = await bcrypt.compare(dto.password, user.password);
    if (!ok) throw new UnauthorizedException({ error: 'Invalid email or password.' });

    const accessToken = await this.jwt.signAsync({
      sub: user.id,
      username: user.username,
    });

    return {
      accessToken,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        displayName: user.displayName,
      },
    };
  }
}
