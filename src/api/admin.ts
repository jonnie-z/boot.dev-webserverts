import { Request, Response } from "express";
import { config } from "../config.js"
import { deleteUsers } from "../db/queries/users.js";
import { respondWithError, respondWithJSON } from "../json.js";

export function handlerMetricsServe(req: Request, res: Response) {
    res.set("Content-Type", "text/html; charset=utf-8");
    res.send(`<html>
    <body>
        <h1>Welcome, Chirpy Admin</h1>
    <p>Chirpy has been visited ${config.api.fileServerHits} times!</p>
  </body>
</html>`);
}

export async function handlerMetricsReset(req: Request, res: Response) {
    if (config.api.platform !== "dev") {
        respondWithError(res, 403, "Endpoint unavailable in a non-Dev environment");
        return;
    }

    config.api.fileServerHits = 0;
    await deleteUsers();
    respondWithJSON(res, 200, {success: "Metrics and users reset!"});
}