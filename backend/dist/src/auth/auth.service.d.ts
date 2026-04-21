import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { SignupDto } from './dto/signup.dto';
type PublicUser = {
    id: string;
    email: string;
    username: string;
    displayName: string | null;
};
export declare class AuthService {
    private readonly prisma;
    private readonly jwt;
    constructor(prisma: PrismaService, jwt: JwtService);
    signup(dto: SignupDto): Promise<{
        user: PublicUser;
    }>;
    login(dto: LoginDto): Promise<{
        accessToken: string;
        user: PublicUser;
    }>;
}
export {};
