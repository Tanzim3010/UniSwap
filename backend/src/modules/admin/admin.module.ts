import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";


import { AdminController } from "./admin.controller";
import { AdminService } from "./admin.service";

import { User } from "../users/entities/user.entity";
import { Listing } from "../listings/entities/listing.entity";
import { Category } from "../categories/entities/category.entity";


@Module({
    imports:[
        TypeOrmModule.forFeature([User,Listing,Category]),
    ],
    controllers:[AdminController],
    providers:[AdminService],
    exports:[AdminService],
})

export class AdminModule{}