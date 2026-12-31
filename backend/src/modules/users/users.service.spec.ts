import { afterEach, describe, expect, it, jest } from "@jest/globals";
import { UnauthorizedException } from "@nestjs/common";
import * as bcrypt from "bcrypt";
import { Repository, SelectQueryBuilder } from "typeorm";
import { User } from "./entities/user.entity";
import { UsersService } from "./users.service";

jest.mock("bcrypt", () => ({
  compare: jest.fn(),
  hash: jest.fn(),
}));

function createService() {
  const user = Object.assign(new User(), {
    id: "user-1",
    displayName: "Admin",
    passwordHash: "old-hash",
  });
  const queryBuilder = {
    addSelect: jest.fn().mockReturnThis(),
    where: jest.fn().mockReturnThis(),
    getOne: jest.fn().mockResolvedValue(user),
  };
  const save = jest.fn(async (savedUser: User) => savedUser);
  const repository = {
    createQueryBuilder: jest.fn(
      () => queryBuilder as unknown as SelectQueryBuilder<User>,
    ),
    save,
  } as unknown as Repository<User>;

  return { service: new UsersService(repository), user, save };
}

describe("UsersService password update", () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("rejects a password change when the current password is incorrect", async () => {
    const { service, save } = createService();
    jest.mocked(bcrypt.compare).mockResolvedValue(false);
    jest.spyOn(console, "error").mockImplementation(() => {});

    await expect(
      service.updateUser("user-1", {
        currentPassword: "wrong-password",
        newPassword: "new-password-123",
      }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
    expect(save).not.toHaveBeenCalled();
  });

  it("hashes the new password and does not return the password hash", async () => {
    const { service, user, save } = createService();
    jest.mocked(bcrypt.compare).mockResolvedValue(true);
    jest.mocked(bcrypt.hash).mockResolvedValue("new-hash");

    const result = await service.updateUser("user-1", {
      currentPassword: "current-password",
      newPassword: "new-password-123",
    });

    expect(user.passwordHash).toBe("new-hash");
    expect(save).toHaveBeenCalledWith(user);
    expect(result).not.toHaveProperty("passwordHash");
  });

});
