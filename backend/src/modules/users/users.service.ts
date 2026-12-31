import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';

import { User } from './entities/user.entity';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async getUsers(): Promise<User[]> {
    try {
      return await this.userRepository.find();
    } catch (error) {
      console.error('Error fetching users:', error);
      throw error;
    }
  }

  async getUserById(id: string): Promise<User> {
    try {
      const user = await this.userRepository.findOne({
        where: { id },
      });

      if (!user) {
        throw new NotFoundException(`User with ID ${id} not found`);
      }

      return user;
    } catch (error) {
      console.error(`Error fetching user ${id}:`, error);
      throw error;
    }
  }

  async saveUser(user: User): Promise<User> {
    try {
      return await this.userRepository.save(user);
    }
    catch (error) {
      console.error('Error saving user:', error);
      throw error;
    }
  }

  async findByEmail(
    email: string,
    includePassword = false,
  ): Promise<User | null> {
    try {
      const query = this.userRepository
        .createQueryBuilder('user')
        .where('user.email = :email', { email });

      if (includePassword) {
        query.addSelect('user.passwordHash');
      }

      return await query.getOne();
    } catch (error) {
      console.error('Error fetching user by email:', error);
      throw error;
    }
  }

  async createUser(data: Partial<User>): Promise<User> {
    try {
      if (!data.email) {
        throw new ConflictException('Email is required');
      }

      const existingUser = await this.findByEmail(data.email);

      if (existingUser) {
        throw new ConflictException('Email is already registered');
      }

      const user = this.userRepository.create(data);

      return await this.userRepository.save(user);
    } catch (error) {
      console.error('Error creating user:', error);
      throw error;
    }
  }

  async updateUser(
    id: string,
    data: UpdateUserDto,
  ): Promise<Omit<User, 'passwordHash'>> {
    try {
      const user = await this.userRepository
        .createQueryBuilder('user')
        .addSelect('user.passwordHash')
        .where('user.id = :id', { id })
        .getOne();

      if (!user) {
        throw new NotFoundException(`User with ID ${id} not found`);
      }

      if (data.displayName !== undefined) {
        user.displayName = data.displayName;
      }

      if (data.avatarUrl !== undefined) {
        user.avatarUrl = data.avatarUrl;
      }

      if (data.currentPassword !== undefined || data.newPassword !== undefined) {
        if (!data.currentPassword || !data.newPassword) {
          throw new BadRequestException(
            'Current password and new password are both required.',
          );
        }

        const passwordMatches = await bcrypt.compare(
          data.currentPassword,
          user.passwordHash,
        );
        if (!passwordMatches) {
          throw new UnauthorizedException('Current password is incorrect.');
        }

        user.passwordHash = await bcrypt.hash(data.newPassword, 12);
      }

      const updatedUser = await this.userRepository.save(user);
      const { passwordHash: _passwordHash, ...safeUser } = updatedUser;
      return safeUser;
    } catch (error) {
      console.error(`Error updating user ${id}:`, error);
      throw error;
    }
  }

  async deleteUser(id: string): Promise<void> {
    try {
      const user = await this.getUserById(id);

      await this.userRepository.remove(user);
    } catch (error) {
      console.error(`Error deleting user ${id}:`, error);
      throw error;
    }
  }
}