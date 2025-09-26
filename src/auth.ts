import { Request } from "express";
import { compare, hash } from "bcrypt";
import jwt from "jsonwebtoken";
import type { JwtPayload } from "jsonwebtoken";
import { BadRequestError, UnauthorizedError } from "./types.js";
import { randomBytes } from "crypto";

export async function hashPassword(password: string): Promise<string> {
    return await hash(password, 10);
}

export async function comparePasswordHash(password: string, hash: string): Promise<boolean> {
    return await compare(password, hash);
}

export function makeJWT(userId: string, secret: string): string {
    type payload = Pick<JwtPayload, "iss" | "sub" | "iat" | "exp">;
    const iat = Math.floor(Date.now() / 1000);
    const pl: payload = {
        iss: "chirpy",
        sub: userId,
        iat: iat,
        exp: iat + 3600
    }

    return jwt.sign(pl, secret);
}

export function validateJWT(tokenString: string, secret: string): string {
    let verification: JwtPayload;
    try {
        verification = <JwtPayload>jwt.verify(tokenString, secret);
    } catch (err) {
        throw new UnauthorizedError("Something went wrong verifying JWT");
    }

    return verification.sub!;
}

export function getBearerToken(req: Request): string {
    const auth = req.get("Authorization");
    if (auth === "" || auth === undefined || auth === null) {
        throw new UnauthorizedError("Invalid Authorization header!");
    }
    const bearer = auth.replace("Bearer ", "");
    console.log(bearer);
    return bearer;
}

export function makeRefreshToken(): string {
    const randData = randomBytes(32);
    return randData.toString("hex");
}

export function getAPIKey(req: Request) {
    const auth = req.get("Authorization");
    if (auth === "" || auth === undefined || auth === null) {
        throw new UnauthorizedError("Invalid Authorization header!");
    }
    const apiKey = auth.replace("ApiKey ", "");
    console.log(apiKey);
    return apiKey;
}