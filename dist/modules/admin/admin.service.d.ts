import { Repository } from "typeorm";
import { User } from "../users/entities/user.entity";
import { Listing } from "../listings/entities/listing.entity";
export declare class AdminService {
    private readonly userRepository;
    private readonly listingRepository;
    constructor(userRepository: Repository<User>, listingRepository: Repository<Listing>);
    getAllUsers(): Promise<User[]>;
    getUserById(id: string): Promise<User>;
    suspendUser(id: string): Promise<User>;
    activateUser(id: string): Promise<User>;
    removeListing(id: string): Promise<{
        message: string;
    }>;
}
