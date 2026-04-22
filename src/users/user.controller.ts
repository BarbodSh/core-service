import { Controller } from '@nestjs/common';
import { UsersService } from './users.service';
import { MessagePattern, Payload, RpcException } from '@nestjs/microservices';
import { CreateUserDto } from './dto/create-user.dto';

@Controller()
export class UsersController {
  constructor(private readonly userService: UsersService) {}

  @MessagePattern({ cmd: 'users_create' })
  async createUser(@Payload() data: CreateUserDto) {
    return await this.userService.createUserWithWallet(data);
  }

  @MessagePattern({ cmd: 'users_get_all' })
  async getAllUser() {
    try {
      return await this.userService.findAll();
    } catch (err) {
      throw new RpcException('get all user failed');
    }
  }

  @MessagePattern({ cmd: 'users_get_one' })
  async getOneUser(@Payload() id: number) {
    return await this.userService.findOne(id);
  }

  @MessagePattern({ cmd: 'users_remove' })
  async removeUser(@Payload() id: number) {
    await this.userService.remove(id);
    return 'user remove is successfully';
  }
}
