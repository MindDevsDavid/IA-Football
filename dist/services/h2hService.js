"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.h2hService = exports.H2HService = void 0;
const footballDataClient_1 = require("../api/footballDataClient");
class H2HService {
    async getHeadToHead(homeTeamId, awayTeamId) {
        const matches = await footballDataClient_1.footballDataClient.getHeadToHeadMatches(homeTeamId, awayTeamId);
        let homeWins = 0;
        let awayWins = 0;
        let draws = 0;
        for (const match of matches) {
            const homeGoals = match.score.fullTime.home;
            const awayGoals = match.score.fullTime.away;
            if (homeGoals !== null && awayGoals !== null) {
                if (homeGoals > awayGoals)
                    homeWins++;
                else if (homeGoals < awayGoals)
                    awayWins++;
                else
                    draws++;
            }
        }
        return {
            homeTeamId,
            awayTeamId,
            totalMatches: matches.length,
            homeWins,
            awayWins,
            draws,
        };
    }
    calculateH2HAdvantage(h2h) {
        const total = h2h.totalMatches;
        if (total === 0)
            return 0;
        const homeWinRate = h2h.homeWins / total;
        const awayWinRate = h2h.awayWins / total;
        const drawRate = h2h.draws / total;
        return (homeWinRate * 1.0 + drawRate * 0.5) - (awayWinRate * 1.0);
    }
}
exports.H2HService = H2HService;
exports.h2hService = new H2HService();
//# sourceMappingURL=h2hService.js.map