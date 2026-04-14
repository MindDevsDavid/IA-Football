"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.footballDataClient = exports.FootballDataClient = void 0;
const axios_1 = __importDefault(require("axios"));
const config_1 = require("../config");
class FootballDataClient {
    constructor(apiKey) {
        this.client = axios_1.default.create({
            baseURL: config_1.config.api.footballData.baseUrl,
            headers: {
                'X-Auth-Token': apiKey || config_1.config.api.footballData.token,
            },
            timeout: 10000,
        });
    }
    async getCompetitions() {
        const response = await this.client.get('/competitions');
        return response.data.competitions;
    }
    async getMatches(competitionId, matchday, dateFrom, dateTo) {
        const params = matchday ? { matchday } : {};
        if (dateFrom)
            params.dateFrom = dateFrom;
        if (dateTo)
            params.dateTo = dateTo;
        console.log('[FootballData] getMatches called with:', { competitionId, params });
        const response = await this.client.get(`/competitions/${competitionId}/matches`, { params });
        console.log('[FootballData] Got matches count:', response.data.matches?.length || 0);
        return response.data.matches;
    }
    async getTeam(id) {
        const response = await this.client.get(`/teams/${id}`);
        return response.data;
    }
    async getStandings(competitionId) {
        const response = await this.client.get(`/competitions/${competitionId}/standings`);
        const standings = response.data.standings;
        return standings.find((s) => s.type === 'TOTAL')?.table || [];
    }
    async getTeamMatches(teamId, limit = 5) {
        const response = await this.client.get(`/teams/${teamId}/matches`, {
            params: { limit, status: 'FINISHED' },
        });
        return response.data.matches;
    }
    async getHeadToHeadMatches(team1Id, team2Id) {
        const response = await this.client.get(`/teams/${team1Id}/matches`, {
            params: { limit: 100 },
        });
        const allMatches = response.data.matches;
        return allMatches.filter((m) => m.homeTeam.id === team2Id || m.awayTeam.id === team2Id);
    }
}
exports.FootballDataClient = FootballDataClient;
exports.footballDataClient = new FootballDataClient();
//# sourceMappingURL=footballDataClient.js.map