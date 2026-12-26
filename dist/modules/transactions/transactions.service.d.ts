import { Repository } from "typeorm";
import { Transaction } from "./entities/transaction.entity";
export declare class TransactionsService {
    private readonly transactionRepository;
    getTransactionById(id: string, userId: string): Promise<Transaction>;
    constructor(transactionRepository: Repository<Transaction>);
    getTransactionsByUserId(userId: string): Promise<Transaction[]>;
}
