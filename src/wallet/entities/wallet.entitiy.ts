import { User } from 'src/users/entities/user.entity';
import { Entity, OneToOne, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class Wallet {
    @PrimaryGeneratedColumn()
    id:number

    @OneToOne(()=>User,(user)=>user.wallet)
    user:User
}
