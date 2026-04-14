import { footballDataClient } from '../api/footballDataClient';
import { config } from '../config';
import { formService } from './formService';
import { h2hService } from './h2hService';
import { PredictionInput, PredictionOutput, TeamForm } from '../types';

interface TeamFeatures {
  position: number;
  formScore: number;
  goalsScored: number;
  goalsConceded: number;
}

export class PredictionService {
  private weights = config.prediction.weights;

  async predict(input: PredictionInput): Promise<PredictionOutput> {
    const homeMatches = await footballDataClient.getTeamMatches(input.homeTeamId, 5);
    const awayMatches = await footballDataClient.getTeamMatches(input.awayTeamId, 5);
    const standings = await footballDataClient.getStandings(input.leagueId || 2014);

    const homeTeamStanding = standings.find(s => s.team.id === input.homeTeamId);
    const awayTeamStanding = standings.find(s => s.team.id === input.awayTeamId);

    const homeForm = await formService.getTeamForm(input.homeTeamId, homeMatches);
    const awayForm = await formService.getTeamForm(input.awayTeamId, awayMatches);
    const h2h = await h2hService.getHeadToHead(input.homeTeamId, input.awayTeamId);

    const homeFeatures = this.extractTeamFeatures(homeForm, homeTeamStanding?.position || 10);
    const awayFeatures = this.extractTeamFeatures(awayForm, awayTeamStanding?.position || 10);

    const homeRaw = this.calculateTeamScore(homeFeatures, awayFeatures, h2h, input, true);
    const awayRaw = this.calculateTeamScore(awayFeatures, homeFeatures, h2h, input, false);

    const total = homeRaw + awayRaw;
    const dominance = total > 0 ? Math.abs(homeRaw - awayRaw) / total : 0;
    const drawProb = Math.max(0.08, 0.30 - dominance * 0.35);

    const remainingProb = 1 - drawProb;
    const homeProb = remainingProb * (homeRaw / total);
    const awayProb = remainingProb * (awayRaw / total);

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

  private extractTeamFeatures(form: TeamForm, position: number): TeamFeatures {
    const avg = formService.calculateGoalsAverage(form);
    return {
      position,
      formScore: form.formScore,
      goalsScored: avg.scored,
      goalsConceded: avg.conceded,
    };
  }

  private calculateTeamScore(
    teamFeatures: TeamFeatures,
    opponentFeatures: TeamFeatures,
    h2h: any,
    input: PredictionInput,
    isHome: boolean
  ): number {
    const formStrength = (teamFeatures.formScore / 100) * this.weights.form;

    const posStrength = ((20 - teamFeatures.position) / 19) * this.weights.position;

    const h2hAdvantage = h2hService.calculateH2HAdvantage(h2h);
    const h2hStrength = ((h2hAdvantage + 1) / 2) * this.weights.h2h;

    const homeBonus = isHome ? this.weights.homeAdvantage : 0;

    let score = formStrength + posStrength + h2hStrength + homeBonus;

    if (input.isFinal) score *= 1.05;
    if (input.isQualified) score *= 1.03;

    return Math.max(0.05, score);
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
    ];
  }
}

export const predictionService = new PredictionService();