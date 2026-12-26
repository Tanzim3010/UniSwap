import { Repository } from "typeorm";
import { Offer } from "./entities/offer.entity";
export declare class OffersService {
    private readonly offerRepository;
    constructor(offerRepository: Repository<Offer>);
    getOffersByBuyerId(buyerId: string): Promise<Offer[]>;
}
