import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { WalletService } from './wallet.service';
import { ChangeBalamceDto } from './dto/change-balance.dto';

@Controller()
export class WalletController {
  constructor(private readonly walletService: WalletService) {}

  @MessagePattern({ cmd: 'wallet_create' })
  async createWallet(@Payload() userId: number) {
    return await this.walletService.createWallet(userId);
  }

  @MessagePattern({ cmd: 'wallet_get_balance' })
  async getBalance(@Payload() userId: number) {
    return await this.walletService.getBalance(userId);
  }

  @MessagePattern({ cmd: 'wallet_deposit' })
  async deposit(@Payload() changeBalanceDto: ChangeBalamceDto) {
    return await this.walletService.deposit(
      changeBalanceDto.userId,
      changeBalanceDto.amount,
    );
  }

  @MessagePattern({ cmd: 'wallet_withdraw' })
  async withdraw(@Payload() changeBalanceDto: ChangeBalamceDto) {
    return await this.walletService.withdraw(
      changeBalanceDto.userId,
      changeBalanceDto.amount,
    );
  }
}
