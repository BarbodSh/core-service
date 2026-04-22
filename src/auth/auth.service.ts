import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from 'src/users/entities/user.entity';
import { UsersService } from 'src/users/users.service';
import { Repository } from 'typeorm';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import * as bcrypt from 'bcrypt';
import { RpcException } from '@nestjs/microservices';
import { BAD_REQUEST, UNAUTHORIZED } from 'src/common/constants/exeption-name';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UsersService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  private async validateUser(dto: LoginDto): Promise<User> {
    const user = await this.userService.findUserWithEmail(dto.email);
    const checkPassword = await bcrypt.compare(dto.password, user.passwordHash);
    if (!checkPassword) throw new RpcException(BAD_REQUEST);

    return user;
  }

  private async createToken(payload: { id: number }) {
    const accessToken = this.jwtService.sign(payload, {
      secret: this.configService.get('JWT_SECRET_ACCESS'),
      expiresIn: this.configService.get('JWT_EXPIRE_IN_ACCESS') || '7d',
    });

    return accessToken;
  }

  async login(dto: LoginDto) {
    const user = await this.validateUser(dto);

    try {
      const token = await this.createToken({ id: user.id });

      Reflect.deleteProperty(user, 'passwordHash');

      return { user, token };
    } catch (err) {
      throw new RpcException('internal server error');
    }
  }

  async register(dto: RegisterDto) {
    return await this.userService.createUserWithWallet(dto);
  }

  async validateToken(token: string): Promise<{ id: number }> {
    const payload = await this.jwtService.verifyAsync<{ id: number }>(token, {
      secret: this.configService.get('JWT_SECRET_ACCESS'),
    });
    console.log(payload);
    if (!payload) throw new RpcException(UNAUTHORIZED);
    return {
      id: payload.id,
    };
  }
}
