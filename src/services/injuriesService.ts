import { TeamInjuries } from '../types';

const mockInjuries: Record<number, TeamInjuries> = {
  109: {
    teamId: 109,
    players: [
      { name: "Pedri", type: "INJURED", reason: "muscle injury", startDate: "2026-04-01" },
      { name: "Brais Méndez", type: "INJURED", reason: "ankle injury", startDate: "2026-04-10" }
    ],
    count: 2
  },
  104: {
    teamId: 104,
    players: [
      { name: "Courtois", type: "INJURED", reason: "ACL injury", startDate: "2026-03-15" }
    ],
    count: 1
  }
};

export class InjuriesService {
  private cache: Map<number, TeamInjuries> = new Map();

  async getTeamInjuries(teamId: number): Promise<TeamInjuries> {
    if (this.cache.has(teamId)) {
      return this.cache.get(teamId)!;
    }

    const injuries = mockInjuries[teamId] || { teamId, players: [], count: 0 };
    this.cache.set(teamId, injuries);
    return injuries;
  }

  calculateInjuryPenalty(injuries: TeamInjuries): number {
    return injuries.count * -5;
  }

  async updateInjuries(teamId: number, injuries: TeamInjuries): Promise<void> {
    this.cache.set(teamId, injuries);
  }
}

export const injuriesService = new InjuriesService();