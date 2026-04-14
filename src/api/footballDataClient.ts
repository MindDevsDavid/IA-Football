import axios, { AxiosInstance } from 'axios';
import { config } from '../config';
import { Match, Standing, Team, League } from '../types';

export class FootballDataClient {
  private client: AxiosInstance;

  constructor(apiKey?: string) {
    this.client = axios.create({
      baseURL: config.api.footballData.baseUrl,
      headers: {
        'X-Auth-Token': apiKey || config.api.footballData.token,
      },
      timeout: 10000,
    });
  }

  async getCompetitions(): Promise<League[]> {
    const response = await this.client.get('/competitions');
    return response.data.competitions;
  }

  async getMatches(competitionId: number, matchday?: number, dateFrom?: string, dateTo?: string): Promise<Match[]> {
    const params: any = matchday ? { matchday } : {};
    if (dateFrom) params.dateFrom = dateFrom;
    if (dateTo) params.dateTo = dateTo;
    console.log('[FootballData] getMatches called with:', { competitionId, params });
    const response = await this.client.get(`/competitions/${competitionId}/matches`, { params });
    console.log('[FootballData] Got matches count:', response.data.matches?.length || 0);
    return response.data.matches;
  }

  async getTeam(id: number): Promise<Team> {
    const response = await this.client.get(`/teams/${id}`);
    return response.data;
  }

  async getStandings(competitionId: number): Promise<Standing[]> {
    const response = await this.client.get(`/competitions/${competitionId}/standings`);
    const standings = response.data.standings;
    return standings.find((s: any) => s.type === 'TOTAL')?.table || [];
  }

  async getTeamMatches(teamId: number, limit: number = 5): Promise<Match[]> {
    const response = await this.client.get(`/teams/${teamId}/matches`, {
      params: { limit, status: 'FINISHED' },
    });
    return response.data.matches;
  }

  async getHeadToHeadMatches(team1Id: number, team2Id: number): Promise<Match[]> {
    const response = await this.client.get(`/teams/${team1Id}/matches`, {
      params: { limit: 100 },
    });
    const allMatches = response.data.matches;
    return allMatches.filter(
      (m: Match) => m.homeTeam.id === team2Id || m.awayTeam.id === team2Id
    );
  }
}

export const footballDataClient = new FootballDataClient();