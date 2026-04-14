import axios, { AxiosInstance } from 'axios';
import { config } from '../config';
import { Match, Standing, Team, League } from '../types';

interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

export class FootballDataClient {
  private client: AxiosInstance;
  private cache: Map<string, CacheEntry<any>> = new Map();
  private cacheTTL = config.cache.ttl;

  constructor(apiKey?: string) {
    this.client = axios.create({
      baseURL: config.api.footballData.baseUrl,
      headers: {
        'X-Auth-Token': apiKey || config.api.footballData.token,
      },
      timeout: 10000,
    });
  }

  private getCached<T>(key: string): T | null {
    const entry = this.cache.get(key);
    if (entry && Date.now() < entry.expiresAt) {
      return entry.data as T;
    }
    this.cache.delete(key);
    return null;
  }

  private setCache<T>(key: string, data: T): void {
    this.cache.set(key, { data, expiresAt: Date.now() + this.cacheTTL });
  }

  async getCompetitions(): Promise<League[]> {
    const key = 'competitions';
    const cached = this.getCached<League[]>(key);
    if (cached) return cached;

    const response = await this.client.get('/competitions');
    const result = response.data.competitions;
    this.setCache(key, result);
    return result;
  }

  async getMatches(competitionId: number, matchday?: number, dateFrom?: string, dateTo?: string): Promise<Match[]> {
    const key = `matches:${competitionId}:${matchday}:${dateFrom}:${dateTo}`;
    const cached = this.getCached<Match[]>(key);
    if (cached) return cached;

    const params: any = matchday ? { matchday } : {};
    if (dateFrom) params.dateFrom = dateFrom;
    if (dateTo) params.dateTo = dateTo;
    const response = await this.client.get(`/competitions/${competitionId}/matches`, { params });
    const result = response.data.matches;
    this.setCache(key, result);
    return result;
  }

  async getTeam(id: number): Promise<Team> {
    const key = `team:${id}`;
    const cached = this.getCached<Team>(key);
    if (cached) return cached;

    const response = await this.client.get(`/teams/${id}`);
    const result = response.data;
    this.setCache(key, result);
    return result;
  }

  async getStandings(competitionId: number): Promise<Standing[]> {
    const key = `standings:${competitionId}`;
    const cached = this.getCached<Standing[]>(key);
    if (cached) return cached;

    const response = await this.client.get(`/competitions/${competitionId}/standings`);
    const standings = response.data.standings;
    const result = standings.find((s: any) => s.type === 'TOTAL')?.table || [];
    this.setCache(key, result);
    return result;
  }

  async getTeamMatches(teamId: number, limit: number = 5): Promise<Match[]> {
    const key = `teamMatches:${teamId}:${limit}`;
    const cached = this.getCached<Match[]>(key);
    if (cached) return cached;

    const response = await this.client.get(`/teams/${teamId}/matches`, {
      params: { limit, status: 'FINISHED' },
    });
    const result = response.data.matches;
    this.setCache(key, result);
    return result;
  }

  async getHeadToHeadMatches(team1Id: number, team2Id: number): Promise<Match[]> {
    const key = `h2h:${team1Id}:${team2Id}`;
    const cached = this.getCached<Match[]>(key);
    if (cached) return cached;

    const response = await this.client.get(`/teams/${team1Id}/matches`, {
      params: { limit: 100 },
    });
    const allMatches = response.data.matches;
    const result = allMatches.filter(
      (m: Match) => m.homeTeam.id === team2Id || m.awayTeam.id === team2Id
    );
    this.setCache(key, result);
    return result;
  }
}

export const footballDataClient = new FootballDataClient();
