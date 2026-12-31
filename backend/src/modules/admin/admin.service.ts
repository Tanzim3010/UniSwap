import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { User } from "../users/entities/user.entity";
import { Listing } from "../listings/entities/listing.entity";
import { Category } from "../categories/entities/category.entity";
import { UserStatus } from "@/src/common/enums/user-status.enum";
import {
    ListListingsQueryDto,
    ListingSort,
} from "../listings/dto/list-listings-query.dto";

@Injectable()
export class AdminService{
    constructor(
        @InjectRepository(User)
        private readonly userRepository:Repository<User>,

        @InjectRepository(Listing)
        private readonly listingRepository:Repository<Listing>,

        @InjectRepository(Category)
        private readonly categoryRepository:Repository<Category>,
    

    ) {}

        getAllUsers() {
            return this.userRepository.find({
                select: {
                    id: true,
                    email: true,
                    displayName: true,
                    role: true,
                    status: true,
                    isVerified: true,
                    createdAt: true,
                    updatedAt: true,
                },
                order: { createdAt: "DESC" },
            });
        }

        getAllCategories(): Promise<Category[]> {
            return this.categoryRepository.find({
                order: { name: "ASC" },
            });
        }

        async getAllListings(query: ListListingsQueryDto) {
            const builder = this.listingRepository
                .createQueryBuilder("listing")
                .innerJoinAndSelect("listing.category", "category")
                .innerJoin("listing.seller", "seller")
                .addSelect(["seller.id", "seller.displayName"]);

            if (query.search) {
                builder.andWhere(
                    "(listing.title ILIKE :search OR listing.description ILIKE :search)",
                    { search: `%${query.search}%` },
                );
            }

            switch (query.sort) {
                case ListingSort.PRICE_ASC:
                    builder.orderBy("listing.price", "ASC").addOrderBy("listing.createdAt", "DESC");
                    break;
                case ListingSort.PRICE_DESC:
                    builder.orderBy("listing.price", "DESC").addOrderBy("listing.createdAt", "DESC");
                    break;
                default:
                    builder.orderBy("listing.createdAt", "DESC");
            }

            const [listings, total] = await builder
                .skip((query.page - 1) * query.limit)
                .take(query.limit)
                .getManyAndCount();

            return {
                items: listings.map(({ seller, ...listing }) => ({
                    ...listing,
                    seller: { id: seller.id, displayName: seller.displayName },
                })),
                total,
                page: query.page,
                limit: query.limit,
                totalPages: Math.ceil(total / query.limit),
            };
        }

        async getUserById(id: string) {
            const user = await this.userRepository.findOne({
                where: { id },
                select: {
                    id: true,
                    email: true,
                    displayName: true,
                    role: true,
                    status: true,
                    isVerified: true,
                    createdAt: true,
                    updatedAt: true,
                },
            });

            if (!user) {
                throw new NotFoundException("User not found");
            }

            return user;
        }

            async suspendUser (id:string){
            const user = await this.userRepository.findOne({
                where:{id},
            });
            if(!user){
                throw new NotFoundException("User Not Fount!!!!!!!");
            }
            user.status = UserStatus.SUSPENDED;

            return this.userRepository.save(user);
        }


            async activateUser (id:string){
            const user = await this.userRepository.findOne({
                where:{id},
            });
            if(!user){
                throw new NotFoundException("User Not Fount!!!!!");
            }
            user.status = UserStatus.ACTIVE;

            return this.userRepository.save(user);
        }


        async removeListing (id:string){
            const listing = await this.listingRepository.findOne({
                where : {id},
            });
            if(!listing){
                throw new NotFoundException("List not found!!!!!")
            }
            await this.listingRepository.remove(listing);
            return {
                message:"Listing Removed Successfully"
            };
        }
}