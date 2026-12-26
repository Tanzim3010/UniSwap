import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
export declare class UsersService {
    private readonly userRepository;
    constructor(userRepository: Repository<User>);
    getUsers(): Promise<User[]>;
    getUserById(id: string): Promise<User>;
    saveUser(user: User): Promise<User>;
    findByEmail(email: string, includePassword?: boolean): Promise<User | null>;
    createUser(data: Partial<User>): Promise<User>;
    updateUser(id: string, data: Partial<Pick<User, 'displayName'>>): Promise<User>;
    deleteUser(id: string): Promise<void>;
}
