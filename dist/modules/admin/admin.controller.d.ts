import { AdminService } from "./admin.service";
export declare class AdminController {
    private readonly adminService;
    constructor(adminService: AdminService);
    getAllUsers(): Promise<import("../users/entities/user.entity").User[]>;
    getUserById(id: string): Promise<import("../users/entities/user.entity").User>;
    suspendUser(id: string): Promise<import("../users/entities/user.entity").User>;
    activateUser(id: string): Promise<import("../users/entities/user.entity").User>;
    removeListing(id: string): Promise<{
        message: string;
    }>;
}
