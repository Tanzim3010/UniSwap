import {
    Controller,
    Get,
    Patch,
    Delete,
    Param,
    ParseUUIDPipe,
    Query,
    UseGuards,
} from "@nestjs/common";

import { AdminService } from "./admin.service";
import { Roles } from "@/common/decorators/roles.decorator";
import { Role } from "@/common/enums/role.enum";
import { JwtGuard } from "@/common/guard/jwt.guard";
import { RolesGuard } from "@/common/guard/roles.guard";
import { ValidationPipe } from "@/common/pipes/validation.pipe";
import { ListListingsQueryDto } from "@/modules/listings/dto/list-listings-query.dto";


@Controller('admin')
@UseGuards(JwtGuard, RolesGuard)
@Roles(Role.ADMIN, Role.SUPER_ADMIN)
export class AdminController {
    constructor(
        private readonly adminService: AdminService,
    ) {}

    @Get('users')
    getAllUsers() {
        return this.adminService.getAllUsers();
    }

    @Get('categories')
    getAllCategories() {
        return this.adminService.getAllCategories();
    }

    @Get('listings')
    getAllListings(@Query(new ValidationPipe()) query: ListListingsQueryDto) {
        return this.adminService.getAllListings(query);
    }

    @Get('users/:id')
    getUserById(@Param('id', ParseUUIDPipe) id: string) {
        return this.adminService.getUserById(id);
    }

    @Patch('users/:id/suspend')
    suspendUser(
        @Param('id', ParseUUIDPipe)
         id:string,
    ){
        return this.adminService.suspendUser(id);
    }

    @Patch('users/:id/activate')
    activateUser(
        @Param('id', ParseUUIDPipe)
        id:string,
    ){
        return this.adminService.activateUser(id);
    }

    @Delete('listings/:id')
    removeListing (
        @Param('id',ParseUUIDPipe) id : string ,
    ){
        return this.adminService.removeListing(id);
    }



}