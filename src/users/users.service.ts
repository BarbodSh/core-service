// src/users/users.service.ts
import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import * as bcrypt from 'bcrypt';
import { RpcException } from '@nestjs/microservices';
import { CONFLICT, NOT_FOUND } from 'src/common/constants/exeption-name';
import { WalletService } from 'src/wallet/wallet.service';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    private readonly walletService: WalletService,
  ) {}

  async createUserWithWallet(createUserDto: CreateUserDto) {
    const isExist = await this.usersRepository.findOne({
      where: { email: createUserDto.email },
    });
    if (isExist) throw new RpcException(CONFLICT);
    try {
      const saltRounds = 10;
      const passwordHash = await bcrypt.hash(
        createUserDto.password,
        saltRounds,
      );

      const newUser = this.usersRepository.create({
        ...createUserDto,
        passwordHash,
      });

      const savedUser = await this.usersRepository.save(newUser);

      const wallet = await this.walletService.createWallet(savedUser.id);
      Reflect.deleteProperty(savedUser, 'passwordHash');
      return { user: savedUser, wallet };
    } catch (err) {
      throw new RpcException('internal server error');
    }
  }

  async findAll(): Promise<User[]> {
    return await this.usersRepository.find({});
  }

  async findOne(id: number): Promise<User> {
    const user = await this.usersRepository.findOne({
      where: { id },
    });
    if (!user) {
      throw new RpcException(NOT_FOUND);
    }
    return user;
  }

  async findUserWithEmail(email: string): Promise<User> {
    const user = await this.usersRepository.findOne({
      where: { email },
    });
    if (!user) {
      throw new RpcException(NOT_FOUND);
    }
    return user;
  }

  async findUserWithWallet(id: number): Promise<User> {
    const user = await this.usersRepository.findOne({
      where: { id },
      relations: ['wallet'],
    });
    if (!user) {
      throw new RpcException(NOT_FOUND);
    }
    return user;
  }

  async remove(id: number): Promise<void> {
    const result = await this.usersRepository.delete(id);
    if (result.affected === 0) {
      throw new RpcException(NOT_FOUND);
    }
  }
}
