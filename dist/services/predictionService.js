"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.predictionService = exports.PredictionService = void 0;
const footballDataClient_1 = require("../api/footballDataClient");
const formService_1 = require("./formService");
const h2hService_1 = require("./h2hService");
const injuriesService_1 = require("./injuriesService");
class PredictionService {
    constructor() {
        this.weights = {
            form: 0.30,
            position: 0.15,
            h2h: 0.20,
            injuries: 0.15,
            homeAdvantage: 0.10,
            context: 0.10,
        };
    }
    async predict(input) {
        const homeMatches = await footballDataClient_1.footballDataClient.getTeamMatches(input.homeTeamId, 5);
        const awayMatches = await footballDataClient_1.footballDataClient.getTeamMatches(input.awayTeamId, 5);
        const standings = await footballDataClient_1.footballDataClient.getStandings(input.leagueId || 2014);
        const homeTeamStanding = standings.find(s => s.team.id === input.homeTeamId);
        const awayTeamStanding = standings.find(s => s.team.id === input.awayTeamId);
        const homeForm = await formService_1.formService.getTeamForm(input.homeTeamId, homeMatches);
        const awayForm = await formService_1.formService.getTeamForm(input.awayTeamId, awayMatches);
        const homeInjuries = await injuriesService_1.injuriesService.getTeamInjuries(input.homeTeamId);
        const awayInjuries = await injuriesService_1.injuriesService.getTeamInjuries(input.awayTeamId);
        const h2h = await h2hService_1.h2hService.getHeadToHead(input.homeTeamId, input.awayTeamId);
        const homeFeatures = this.extractTeamFeatures(homeForm, homeTeamStanding?.position || 10, homeInjuries.count);
        const awayFeatures = this.extractTeamFeatures(awayForm, awayTeamStanding?.position || 10, awayInjuries.count);
        const homeScore = this.calculateTeamScore(homeFeatures, awayFeatures, h2h, input);
        const awayScore = this.calculateTeamScore(awayFeatures, homeFeatures, h2h, input);
        const totalScore = homeScore + awayScore + 0.1;
        const homeProb = homeScore / totalScore;
        const awayProb = awayScore / totalScore;
        const drawProb = 0.1 / totalScore;
        const confidence = this.determineConfidence(homeForm, awayForm, h2h);
        return {
            homeTeamProbability: Math.round(homeProb * 100) / 100,
            awayTeamProbability: Math.round(awayProb * 100) / 100,
            drawProbability: Math.round(drawProb * 100) / 100,
            recommendedBet: this.getRecommendedBet(homeProb, awayProb, drawProb),
            confidence,
            features: this.buildFeatures(homeFeatures, awayFeatures, homeForm, awayForm),
        };
    }
    extractTeamFeatures(form, position, injuryCount) {
        const avg = formService_1.formService.calculateGoalsAverage(form);
        return {
            position,
            formScore: form.formScore,
            goalsScored: avg.scored,
            goalsConceded: avg.conceded,
            injuryPenalty: injuriesService_1.injuriesService.calculateInjuryPenalty({ teamId: form.teamId, players: [], count: injuryCount }),
        };
    }
    calculateTeamScore(teamFeatures, opponentFeatures, h2h, input) {
        let score = 0;
        const formDiff = teamFeatures.formScore - opponentFeatures.formScore;
        score += formDiff * this.weights.form;
        const posFactor = (20 - teamFeatures.position) / 20;
        score += posFactor * this.weights.position;
        const h2hAdvantage = h2hService_1.h2hService.calculateH2HAdvantage(h2h);
        score += h2hAdvantage * this.weights.h2h;
        score += teamFeatures.injuryPenalty * this.weights.injuries;
        score += this.weights.homeAdvantage;
        if (input.isFinal)
            score *= 1.0 + (input.isFinal ? 0.1 : 0);
        if (input.isQualified)
            score *= 1.0 + (input.isQualified ? 0.05 : 0);
        return Math.max(0.1, score + 50);
    }
    determineConfidence(homeForm, awayForm, h2h) {
        const formDiff = Math.abs(homeForm.formScore - awayForm.formScore);
        const h2hCount = h2h.totalMatches;
        if (formDiff > 30 || h2hCount > 5)
            return 'HIGH';
        if (formDiff > 15 || h2hCount > 2)
            return 'MEDIUM';
        return 'LOW';
    }
    getRecommendedBet(home, away, draw) {
        if (home > away && home > draw)
            return 'HOME';
        if (away > home && away > draw)
            return 'AWAY';
        return 'DRAW';
    }
    buildFeatures(homeFeatures, awayFeatures, homeForm, awayForm) {
        return [
            { name: 'Posición en tabla', homeValue: homeFeatures.position, awayValue: awayFeatures.position },
            { name: 'Forma (%)', homeValue: Math.round(homeFeatures.formScore), awayValue: Math.round(awayFeatures.formScore) },
            { name: 'Goles prom.', homeValue: homeFeatures.goalsScored.toFixed(1), awayValue: awayFeatures.goalsScored.toFixed(1) },
            { name: 'Lesiones', homeValue: -homeFeatures.injuryPenalty / 5, awayValue: -awayFeatures.injuryPenalty / 5 },
        ];
    }
}
exports.PredictionService = PredictionService;
exports.predictionService = new PredictionService();
//# sourceMappingURL=predictionService.js.map