import { footballDataClient } from '../api/footballDataClient';
import { formService } from './formService';
import { h2hService } from './h2hService';
import { injuriesService } from './injuriesService';
import { PredictionInput, PredictionOutput, TeamForm } from '../types';

interface TeamFeatures {
  position: number;
  formScore: number;
  goalsScored: number;
  goalsConceded: number;
  injuryPenalty: number;
}

export class PredictionService {
  private weights = {
    form: 0.30,
    position: 0.15,
    h2h: 0.20,
    injuries: 0.15,
    homeAdvantage: 0.10,
    context: 0.10,
  };

  async predict(input: PredictionInput): Promise<PredictionOutput> {
    const homeMatches = await footballDataClient.getTeamMatches(input.homeTeamId, 5);
    const awayMatches = await footballDataClient.getTeamMatches(input.awayTeamId, 5);
    const standings = await footballDataClient.getStandings(input.leagueId || 2014);

    const homeTeamStanding = standings.find(s => s.team.id === input.homeTeamId);
    const awayTeamStanding = standings.find(s => s.team.id === input.awayTeamId);

    const homeForm = await formService.getTeamForm(input.homeTeamId, homeMatches);
    const awayForm = await formService.getTeamForm(input.awayTeamId, awayMatches);
    const homeInjuries = await injuriesService.getTeamInjuries(input.homeTeamId);
    const awayInjuries = await injuriesService.getTeamInjuries(input.awayTeamId);
    const h2h = await h2hService.getHeadToHead(input.homeTeamId, input.awayTeamId);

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

  private extractTeamFeatures(form: TeamForm, position: number, injuryCount: number): TeamFeatures {
    const avg = formService.calculateGoalsAverage(form);
    return {
      position,
      formScore: form.formScore,
      goalsScored: avg.scored,
      goalsConceded: avg.conceded,
      injuryPenalty: injuriesService.calculateInjuryPenalty({ teamId: form.teamId, players: [], count: injuryCount }),
    };
  }

  private calculateTeamScore(
    teamFeatures: TeamFeatures,
    opponentFeatures: TeamFeatures,
    h2h: any,
    input: PredictionInput
  ): number {
    let score = 0;

    const formDiff = teamFeatures.formScore - opponentFeatures.formScore;
    score += formDiff * this.weights.form;

    const posFactor = (20 - teamFeatures.position) / 20;
    score += posFactor * this.weights.position;

    const h2hAdvantage = h2hService.calculateH2HAdvantage(h2h);
    score += h2hAdvantage * this.weights.h2h;

    score += teamFeatures.injuryPenalty * this.weights.injuries;

    score += this.weights.homeAdvantage;

    if (input.isFinal) score *= 1.0 + (input.isFinal ? 0.1 : 0);
    if (input.isQualified) score *= 1.0 + (input.isQualified ? 0.05 : 0);

    return Math.max(0.1, score + 50);
  }

  private determineConfidence(homeForm: TeamForm, awayForm: TeamForm, h2h: any): 'LOW' | 'MEDIUM' | 'HIGH' {
    const formDiff = Math.abs(homeForm.formScore - awayForm.formScore);
    const h2hCount = h2h.totalMatches;

    if (formDiff > 30 || h2hCount > 5) return 'HIGH';
    if (formDiff > 15 || h2hCount > 2) return 'MEDIUM';
    return 'LOW';
  }

  private getRecommendedBet(home: number, away: number, draw: number): 'HOME' | 'AWAY' | 'DRAW' {
    if (home > away && home > draw) return 'HOME';
    if (away > home && away > draw) return 'AWAY';
    return 'DRAW';
  }

  private buildFeatures(homeFeatures: TeamFeatures, awayFeatures: TeamFeatures, homeForm: TeamForm, awayForm: TeamForm) {
    return [
      { name: 'Posición en tabla', homeValue: homeFeatures.position, awayValue: awayFeatures.position },
      { name: 'Forma (%)', homeValue: Math.round(homeFeatures.formScore), awayValue: Math.round(awayFeatures.formScore) },
      { name: 'Goles prom.', homeValue: homeFeatures.goalsScored.toFixed(1), awayValue: awayFeatures.goalsScored.toFixed(1) },
      { name: 'Lesiones', homeValue: -homeFeatures.injuryPenalty / 5, awayValue: -awayFeatures.injuryPenalty / 5 },
    ];
  }
}

export const predictionService = new PredictionService();