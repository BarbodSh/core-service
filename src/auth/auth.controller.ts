import { Controller } from '@nestjs/common';
import { AuthService } from './auth.service';
import { MessagePattern, Payload, RpcException } from '@nestjs/microservices';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { BAD_REQUEST } from 'src/common/constants/exeption-name';
import { TokenDto } from './dto/token.dto';

@Controller()
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @MessagePattern({ cmd: 'register' })
  async register(@Payload() dto: RegisterDto) {
    return await this.authService.register(dto);
  }

  @MessagePattern({ cmd: 'login' })
  async login(@Payload() dto: LoginDto) {
    console.log('test');
    return await this.authService.login(dto);
  }

  @MessagePattern({ cmd: 'validate_token' })
  async validateToken(@Payload() payload: TokenDto) {
    if (!payload.token || typeof payload.token !== 'string')
      throw new RpcException(BAD_REQUEST);
    try {
      return await this.authService.validateToken(payload.token);
    } catch (err) {
      throw new RpcException('internal server error');
    }
  }
}
