import { Request, Response } from "express";
import { getUserByEmail } from "../db/queries/users.js";
import { respondWithJSON } from "../json.js";
import { comparePasswordHash, getBearerToken, makeJWT, makeRefreshToken } from "../auth.js";
import { UnauthorizedError } from "../types.js";
import { config } from "../config.js";
import { NewRefreshToken } from "../db/schema.js";
import { createRefreshToken, getRefreshToken, updateRefreshToken } from "../db/queries/refresh_tokens.js";

export async function handlerLogin(req: Request, res: Response) {
    type LoginRequest = {
        password: string;
        email: string;
    }

    const loginRequest: LoginRequest = req.body;

    const user = await getUserByEmail(loginRequest.email);

    if (!user) {
        throw new UnauthorizedError("invalid username or password");
    }

    const match = await comparePasswordHash(loginRequest.password, user.hashedPassword);
    
    const token = makeRefreshToken();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 60);
    const newRefreshToken: NewRefreshToken = {
        token,
        userId: user.id,
        expiresAt: expiresAt,
    };

    const refreshToken = await createRefreshToken(newRefreshToken);
    if (refreshToken === undefined) {
        throw new Error("Issue creating refresh token");
    }

    if (match) {
        const token = makeJWT(user.id, config.api.secret);

        respondWithJSON(res, 200, {
            id: user.id,
            email: user.email,
            createdAt: user.createdAt,
            updatedAt: user.updatedAt,
            token: token, 
            refreshToken: refreshToken.token,
            isChirpyRed: user.isChirpyRed,
        });
    } else {
        throw new UnauthorizedError("invalid username or password");
    }
}

export async function handlerRefresh(req: Request, res: Response) {
    const bearer = getBearerToken(req);

    const refreshToken = await getRefreshToken(bearer);
    console.log(refreshToken);
    if (refreshToken === undefined) {
        throw new UnauthorizedError("Invalid refresh token");
    }
    if (refreshToken.expiresAt < new Date()) {
        throw new UnauthorizedError("Refresh token expired");
    }
    if (refreshToken.revokedAt !== null) {
        throw new UnauthorizedError("Refresh token revoked");
    }

    const token = makeJWT(refreshToken.userId, config.api.secret);

    respondWithJSON(res, 200, {
        token: token,
    });
}

export async function handlerRevoke(req: Request, res: Response) {
    const bearer = getBearerToken(req);

    const refreshToken = await getRefreshToken(bearer);

    refreshToken.revokedAt = new Date();
    refreshToken.updatedAt = new Date();

    const response = await updateRefreshToken(refreshToken);

    respondWithJSON(res, 204, {});
}