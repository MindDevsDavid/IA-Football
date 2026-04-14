import { footballDataClient } from '../api/footballDataClient';
import { Match, HeadToHead } from '../types';

export class H2HService {
  async getHeadToHead(homeTeamId: number, awayTeamId: number): Promise<HeadToHead> {
    const matches = await footballDataClient.getHeadToHeadMatches(homeTeamId, awayTeamId);
    
    let homeWins = 0;
    let awayWins = 0;
    let draws = 0;

    for (const match of matches) {
      const homeGoals = match.score.fullTime.home;
      const awayGoals = match.score.fullTime.away;
      
      if (homeGoals !== null && awayGoals !== null) {
        if (homeGoals > awayGoals) homeWins++;
        else if (homeGoals < awayGoals) awayWins++;
        else draws++;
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

  calculateH2HAdvantage(h2h: HeadToHead): number {
    const total = h2h.totalMatches;
    if (total === 0) return 0;
    
    const homeWinRate = h2h.homeWins / total;
    const awayWinRate = h2h.awayWins / total;
    const drawRate = h2h.draws / total;
    
    return (homeWinRate * 1.0 + drawRate * 0.5) - (awayWinRate * 1.0);
  }
}

export const h2hService = new H2HService();