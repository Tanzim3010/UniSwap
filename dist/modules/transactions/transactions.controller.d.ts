import { AuthUser } from "@/common/interfaces/auth-user.interface";
import { TransactionsService } from "./transactions.service";
export declare class TransactionsController {
    private readonly transactionsService;
    constructor(transactionsService: TransactionsService);
    getMyTransactions(authUser: AuthUser): Promise<import("./entities/transaction.entity").Transaction[]>;
    getTransaction(id: string, authUser: AuthUser): Promise<import("./entities/transaction.entity").Transaction>;
}
