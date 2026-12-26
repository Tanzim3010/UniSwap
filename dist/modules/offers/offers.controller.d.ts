import { AuthUser } from "@/common/interfaces/auth-user.interface";
import { OffersService } from "./offers.service";
export declare class OffersController {
    private readonly offersService;
    constructor(offersService: OffersService);
    getMyOffers(authUser: AuthUser): Promise<import("./entities/offer.entity").Offer[]>;
}
