"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const express_1 = __importDefault(require("express"));
const path_1 = __importDefault(require("path"));
const predictionService_1 = require("./services/predictionService");
const footballDataClient_1 = require("./api/footballDataClient");
const app = (0, express_1.default)();
app.use(express_1.default.json());
app.use(express_1.default.static(path_1.default.join(__dirname, '../public')));
app.get('/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});
app.get('/competitions/:id/matches', async (req, res) => {
    try {
        const competitionId = parseInt(req.params.id);
        const daysAhead = parseInt(req.query.days) || 7;
        const now = new Date();
        const futureDate = new Date(now.getTime() + daysAhead * 24 * 60 * 60 * 1000);
        const dateFrom = now.toISOString().split('T')[0];
        const dateTo = futureDate.toISOString().split('T')[0];
        console.log('[API] Request matches:', { competitionId, dateFrom, dateTo });
        const allMatches = await footballDataClient_1.footballDataClient.getMatches(competitionId, undefined, dateFrom, dateTo);
        console.log('[API] All matches fetched:', allMatches.length);
        const upcomingMatches = allMatches.filter(match => {
            const isScheduled = match.status === 'SCHEDULED' || match.status === 'TIMED';
            console.log('[API] Match:', match.id, 'status:', match.status, 'isScheduled:', isScheduled);
            return isScheduled;
        }).sort((a, b) => new Date(a.utcDate).getTime() - new Date(b.utcDate).getTime());
        console.log('[API] Upcoming matches:', upcomingMatches.length);
        const matchesResponse = upcomingMatches.map(match => ({
            id: match.id,
            homeTeam: { id: match.homeTeam.id, name: match.homeTeam.name, shortName: match.homeTeam.shortName, crest: match.homeTeam.crest },
            awayTeam: { id: match.awayTeam.id, name: match.awayTeam.name, shortName: match.awayTeam.shortName, crest: match.awayTeam.crest },
            utcDate: match.utcDate,
            status: match.status,
            competition: match.competition,
        }));
        res.json({ count: matchesResponse.length, matches: matchesResponse });
    }
    catch (error) {
        console.error('Error fetching matches:', error);
        res.status(500).json({ error: 'Error al obtener partidos' });
    }
});
app.get('/teams', async (_req, res) => {
    try {
        const standings = await footballDataClient_1.footballDataClient.getStandings(2014);
        res.json({
            competition: 'Premier League',
            teams: standings.map(s => ({
                id: s.team.id,
                name: s.team.name,
                position: s.position
            }))
        });
    }
    catch (error) {
        res.status(500).json({ error: 'Error al obtener equipos' });
    }
});
app.post('/predict', async (req, res) => {
    try {
        const input = req.body;
        if (!input.homeTeamId || !input.awayTeamId) {
            return res.status(400).json({ error: 'Faltan homeTeamId o awayTeamId' });
        }
        const prediction = await predictionService_1.predictionService.predict(input);
        res.json(prediction);
    }
    catch (error) {
        console.error('Prediction error:', error);
        res.status(500).json({ error: 'Error al generar predicción' });
    }
});
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`IA Football API running on port ${PORT}`);
});
exports.default = app;
//# sourceMappingURL=index.js.map