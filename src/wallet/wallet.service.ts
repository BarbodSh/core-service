import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Wallet } from './entities/wallet.entitiy';
import { Repository } from 'typeorm';
import { User } from 'src/users/entities/user.entity';
import { RpcException } from '@nestjs/microservices';
import { BAD_REQUEST, NOT_FOUND } from 'src/common/constants/exeption-name';

@Injectable()
export class WalletService {
  constructor(
    @InjectRepository(Wallet)
    private readonly walletRepository: Repository<Wallet>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async createWallet(userId: number) {
    const wallet = this.walletRepository.create({
      user: { id: userId },
      balance: 0,
    });
    return await this.walletRepository.save(wallet);
  }

  async getBalance(userId: number) {
    const wallet = await this.walletRepository.findOne({
      where: { user: { id: userId } },
      relations: ['user'],
    });
    if (!wallet) throw new RpcException(NOT_FOUND);
    return wallet;
  }

  async deposit(userId: number, amount: number) {
    let wallet = await this.walletRepository.findOne({
      where: { user: { id: userId } },
      relations: ['user'],
    });

    if (!wallet) {
      const user = await this.userRepository.findOne({ where: { id: userId } });
      if (!user) throw new RpcException(NOT_FOUND);
      wallet = this.walletRepository.create({ user, balance: 0 });
    }

    const numberBalance = Number(wallet.balance);
    wallet.balance = numberBalance + amount;

    return await this.walletRepository.save(wallet);
  }

  async withdraw(userId: number, amount: number) {
    let wallet = await this.walletRepository.findOne({
      where: { user: { id: userId } },
      relations: ['user'],
    });

    if (!wallet) throw new RpcException(NOT_FOUND);

    const numberBalance = Number(wallet.balance);
    if (numberBalance < amount) throw new RpcException(BAD_REQUEST);

    wallet.balance = numberBalance - amount;

    return await this.walletRepository.save(wallet);
  }
}
