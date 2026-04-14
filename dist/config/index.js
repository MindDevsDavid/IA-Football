"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.config = void 0;
require("dotenv/config");
exports.config = {
    api: {
        footballData: {
            baseUrl: 'https://api.football-data.org/v4',
            token: process.env.FOOTBALL_DATA_API_KEY || '',
        },
    },
    server: {
        port: parseInt(process.env.PORT || '3000', 10),
    },
    cache: {
        ttl: 60 * 60 * 1000,
    },
    prediction: {
        weights: {
            formLast5: 0.25,
            tablePosition: 0.15,
            injuries: 0.15,
            h2h: 0.15,
            isFinal: 0.10,
            isQualified: 0.10,
            coachChange: 0.10,
        },
    },
};
//# sourceMappingURL=index.js.map