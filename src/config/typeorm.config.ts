import { ConfigModule, ConfigService } from "@nestjs/config";
import { TypeOrmModuleAsyncOptions } from "@nestjs/typeorm";
import { Permission } from "src/users/entities/permission.entity";
import { RefreshToken } from "src/users/entities/refresh-token.entity";
import { Role } from "src/users/entities/role.entity";
import { User } from "src/users/entities/user.entity";
import { Wallet } from "src/wallet/entities/wallet.entitiy";

export const typeOrmConfig: TypeOrmModuleAsyncOptions={
    imports:[ConfigModule],
    inject:[ConfigModule],
    useFactory:(configService:ConfigService) =>({
        type:'mysql',
        host:configService.get<string>('CORE_DB_HOST'),
        port:parseInt(configService.get<string>('CORE_DB_PORT') ?? '3306',10),
        username:configService.get<string>('CORE_DB_USER'),
        password:configService.get<string>('CORE_DB_PASSWORD'),
        database:configService.get<string>('CORE_DB_NAME'),
        entities: [User,Wallet,Permission,Role,RefreshToken],
        synchronize:true
    })
}