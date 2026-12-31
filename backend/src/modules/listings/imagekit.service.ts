import ImageKit, { toFile } from "@imagekit/nodejs";
import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from "@nestjs/common";

const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

@Injectable()
export class ImageKitService {
  private client: ImageKit | null = null;

  constructor() {
    const privateKey = process.env.IMAGEKIT_PRIVATE_KEY?.trim();
    if (privateKey) {
      this.client = new ImageKit({ privateKey });
    }
  }

  async uploadListingImage(file?: Express.Multer.File, folder = "/uniswap/listings",): Promise<string> {
    if (!file) {
      throw new BadRequestException("Please select an image file.");
    }

    if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      throw new BadRequestException(
        "Only JPG, PNG, and WebP images are allowed."
      );
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      throw new BadRequestException("Image must be 5 MB or smaller.");
    }

    if (!this.client) {
      throw new InternalServerErrorException(
        "Image upload is not configured on the server."
      );
    }

    

    const formattedFile = await toFile(file.buffer, file.originalname);

    const response = await this.client.files.upload({
      file: formattedFile,
      fileName: file.originalname,
      folder,
    });

    if (!response.url) {
      throw new InternalServerErrorException("Image upload failed.");
    }

    return response.url;
  }

  
}