import {
  IsNotEmpty,
  IsNumber,
  IsPositive
} from 'class-validator';

export class ChangeBalamceDto {
@IsNumber({},{message:'user id is number'})
@IsNotEmpty({message:'user id is required'})
userId:number
@IsNumber({},{message:'amount is number'})
@IsNotEmpty({message:'amount is required'})
@IsPositive({message:'amount is positive'})
amount:number
}


