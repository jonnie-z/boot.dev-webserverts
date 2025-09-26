import { Request, Response } from "express";

import { createUser, getUserById, updateUser, upgradeUser, UpgradeUserParams } from "../db/queries/users.js";
import { respondWithError, respondWithJSON } from "../json.js";
import { getAPIKey, getBearerToken, hashPassword, validateJWT } from "../auth.js";
import { config } from "../config.js";
import { NotFoundError, UnauthorizedError } from "../types.js";
import { NewUser } from "../db/schema.js";

type CreateUserRequest = {
    password: string;
    email: string;
}

export async function handlerCreateUser(req: Request, res: Response) {
    const createUserRequest: CreateUserRequest = req.body;
    const hashedPassword = await hashPassword(createUserRequest.password);
    const user = await createUser({
        email: createUserRequest.email,
        hashedPassword,
    });
    
    if (user) {
        respondWithJSON(res, 201, {
            id: user.id,
            email: user.email,
            createdAt: user.createdAt,
            updatedAt: user.updatedAt,
            isChirpyRed: user.isChirpyRed,
        } satisfies UserResponse);
        return;
    }

    respondWithError(res, 500, "Something went wrong creating user");
}

type UserResponse = Omit<NewUser, "hashedPassword">;

type UpdateUserRequest = {
        password: string;
        email: string;
    }

export async function handlerUpdateUser(req: Request, res: Response) {
    const bearer = getBearerToken(req);
    const userId = validateJWT(bearer, config.api.secret);
    if (userId === null || userId === undefined) {
        throw new UnauthorizedError("Error validating JWT");
    }

    const userRequest: UpdateUserRequest = req.body;

    const newPassword = await hashPassword(userRequest.password);

    const userUpdate: NewUser = {
        id: userId,
        email: userRequest.email,
        hashedPassword: newPassword,
        updatedAt: new Date(),
    }

    const updatedUser = await updateUser(userUpdate);

    respondWithJSON(res, 200, {
        id: updatedUser.id,
        createdAt: updatedUser.createdAt,
        updatedAt: updatedUser.updatedAt,
        email: updatedUser.email,
        isChirpyRed: updatedUser.isChirpyRed,
    } satisfies UserResponse);
}

export async function handlerUpgradeUser(req: Request, res: Response) {
    const apiKey = getAPIKey(req);
    if (apiKey !== config.api.polkaKey) {
        throw new UnauthorizedError("Invalid APIKey!");
    }
    
    type UpgradeRequest = {
        event: string,
        data: {
            userId: string;
        }
    }

    const upgradeRequest: UpgradeRequest = req.body;

    if (upgradeRequest.event !== "user.upgraded") {
        respondWithJSON(res, 204, {});
        return;
    }

    const user = await getUserById(upgradeRequest.data.userId);
    if (!user) {
        throw new NotFoundError("User not found!");
    }

    const userToUpgrade: UpgradeUserParams = {
        id: user.id,
        updatedAt: new Date(),
        isChirpyRed: true,
    }

    const upgradedUser = await upgradeUser(userToUpgrade);
    if (!upgradedUser) {
        throw new Error("Could not upgrade user!");
    }

    respondWithJSON(res, 204, {
        id: upgradedUser.id,
        createdAt: upgradedUser.createdAt,
        updatedAt: upgradedUser.updatedAt,
        email: upgradedUser.email,
        isChirpyRed: upgradedUser.isChirpyRed,
    } satisfies UserResponse)
}