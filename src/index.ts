import express from "express";
import { config } from "./config.js"
import { errorHandler, middlewareLogResponses, middlewareMetricsInc } from "./api/middleware.js";
import { handlerReadiness } from "./api/readiness.js";
import { handlerMetricsReset, handlerMetricsServe } from "./api/admin.js";
import { handlerCreateChirp, handlerDeleteChirp, handlerGetChirp, handlerGetChirps } from "./api/chirps.js";
import { handlerCreateUser, handlerUpdateUser, handlerUpgradeUser } from "./api/users.js";
import { handlerLogin, handlerRefresh, handlerRevoke } from "./api/login.js";

const app = express();

app.use("/app", middlewareMetricsInc, express.static("./src/app"));
app.use(middlewareLogResponses);
app.use(express.json());

app.get("/api/chirps", handlerGetChirps);
app.post("/api/chirps", handlerCreateChirp);
app.get("/api/chirps/:chirpID", handlerGetChirp);
app.delete("/api/chirps/:chirpID", handlerDeleteChirp);
app.post("/api/login", handlerLogin);
app.post("/api/refresh", handlerRefresh);
app.post("/api/revoke", handlerRevoke);
app.get("/api/healthz", handlerReadiness);
app.post("/api/users", handlerCreateUser);
app.put("/api/users", handlerUpdateUser)
app.post("/api/polka/webhooks", handlerUpgradeUser);

app.get("/admin/metrics", handlerMetricsServe);
app.post("/admin/reset", handlerMetricsReset);

app.use(errorHandler);

app.listen(config.api.port, () => {
    console.log(`Server is running at http://localhost:${config.api.port}`);
});
