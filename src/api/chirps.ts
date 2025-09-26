import { Request, Response } from "express";
import { BadRequestError, ForbiddenError, NotFoundError, UnauthorizedError } from "../types.js";
import { respondWithError, respondWithJSON } from "../json.js";
import { NewChirp } from "../db/schema.js";
import { createChirp, deleteChirp, getChirp, getChirps, getChirpsByUserId } from "../db/queries/chirps.js";
import { getBearerToken, validateJWT } from "../auth.js";
import { config } from "../config.js";

export async function handlerGetChirp(req: Request, res: Response) {
    const chirp = await getChirp(req.params.chirpID);

    if (chirp) {
        respondWithJSON(res, 200, chirp);
        return;
    }

    respondWithError(res, 404, "Chirp not found!");
}

export async function handlerGetChirps(req: Request, res: Response) {
    let authorId = "";
    const authorIdQuery = req.query.authorId;
    if (typeof authorIdQuery === "string") {
        authorId = authorIdQuery;
    }

    let sortDesc = false;
    const sortQuery = req.query.sort;
    if (typeof sortQuery === "string") {
        if (sortQuery === "desc") {
            sortDesc = true;
        }
    }

    let chirps;

    if (authorId !== "") {
        chirps = await getChirpsByUserId(authorId, sortDesc);
    } else {
        chirps = await getChirps(sortDesc);
    }

    respondWithJSON(res, 200, chirps);
}

export async function handlerCreateChirp(req: Request, res: Response) {
    const bearer = getBearerToken(req);
    const userId = validateJWT(bearer, config.api.secret);
    if (userId === null || userId === undefined) {
        throw new UnauthorizedError("Invalid JWT Token!");
    }
    await validateChirp(req, res, userId);
}

export async function handlerDeleteChirp(req: Request, res: Response) {
    const chirp = await getChirp(req.params.chirpID);
    if (!chirp) {
        throw new NotFoundError("Chirp not found!");
    }

    const bearer = getBearerToken(req);
    const userId = validateJWT(bearer, config.api.secret);
    if (!userId) {
        throw new UnauthorizedError("Invalid JWT Token!");
    }

    if (chirp.userId !== userId) {
        throw new ForbiddenError("Cannot delete Chirps of other users!");
    }

    await deleteChirp(chirp.id);

    respondWithJSON(res, 204, {});
}

export async function validateChirp(req: Request, res: Response, userId: string) {
    const requestBody = req.body;
    requestBody.userId = userId;
    const cleanedBody = handleProfanity(requestBody.body);
    requestBody.body = cleanedBody;

    if (requestBody.body.length > 140) {
        // res.set("Content-Type", "application/json");
        // const errorResponse: ErrorResponse = {
        //     error: "Chirp is too long",
        // }
        // res.status(400).send(JSON.stringify(errorResponse));

        throw new BadRequestError("Chirp is too long. Max length is 140");

        // return;
    }

    const successResponse: NewChirp = await createChirp(requestBody);

    respondWithJSON(res, 201, successResponse);
}

function handleProfanity(text: string): string {
    const PROFANITY = ["kerfuffle", "sharbert", "fornax"];
    const splitString = text.split(" ");

    const cleanedSplit = splitString.map((value) => {
        if (PROFANITY.includes(value.toLowerCase())) {
            value = "****"
        };
        return value;
    });

    const cleanedString = cleanedSplit.join(" ");

    return cleanedString;
}