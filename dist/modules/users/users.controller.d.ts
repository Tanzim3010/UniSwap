import { UsersService } from "./users.service";
import { AuthUser } from "@/src/common/interfaces/auth-user.interface";
import { UpdateUserDto } from "./dto/update-user.dto";
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    getCurrentUser(authUser: AuthUser): Promise<import("./entities/user.entity").User>;
    updateCurrentUser(authUser: AuthUser, updateUserDto: UpdateUserDto): Promise<import("./entities/user.entity").User>;
}
