import { footballDataClient } from '../api/footballDataClient';
import { Match, TeamForm } from '../types';

export class FormService {
  async getTeamForm(teamId: number, matches: Match[]): Promise<TeamForm> {
    const last5Matches = matches.slice(0, 5);
    
    const formData: TeamForm = {
      teamId,
      last5Matches: [],
      formScore: 0,
    };

    let points = 0;
    let goalsFor = 0;
    let goalsAgainst = 0;

    for (const match of last5Matches) {
      const isHome = match.homeTeam.id === teamId;
      const goalsF = isHome ? match.score.fullTime.home : match.score.fullTime.away;
      const goalsA = isHome ? match.score.fullTime.away : match.score.fullTime.home;

      let result: 'W' | 'D' | 'L' = 'D';
      if (goalsF !== null && goalsA !== null) {
        if (goalsF > goalsA) {
          result = 'W';
          points += 3;
        } else if (goalsF < goalsA) {
          result = 'L';
        } else {
          points += 1;
        }
        goalsFor += goalsF;
        goalsAgainst += goalsA;
      }

      formData.last5Matches.push({ result, goalsFor: goalsF || 0, goalsAgainst: goalsA || 0 });
    }

    const maxPoints = formData.last5Matches.length * 3;
    formData.formScore = maxPoints > 0 ? (points / maxPoints) * 100 : 0;

    return formData;
  }

  async getFormDifference(homeForm: TeamForm, awayForm: TeamForm): Promise<number> {
    return homeForm.formScore - awayForm.formScore;
  }

  calculateGoalsAverage(form: TeamForm): { scored: number; conceded: number } {
    const count = form.last5Matches.length || 1;
    const totalScored = form.last5Matches.reduce((sum, m) => sum + m.goalsFor, 0);
    const totalConceded = form.last5Matches.reduce((sum, m) => sum + m.goalsAgainst, 0);
    return {
      scored: totalScored / count,
      conceded: totalConceded / count,
    };
  }
}

export const formService = new FormService();