import { Match, Standing, Team, League } from '../types';
export declare class FootballDataClient {
    private client;
    constructor(apiKey?: string);
    getCompetitions(): Promise<League[]>;
    getMatches(competitionId: number, matchday?: number, dateFrom?: string, dateTo?: string): Promise<Match[]>;
    getTeam(id: number): Promise<Team>;
    getStandings(competitionId: number): Promise<Standing[]>;
    getTeamMatches(teamId: number, limit?: number): Promise<Match[]>;
    getHeadToHeadMatches(team1Id: number, team2Id: number): Promise<Match[]>;
}
export declare const footballDataClient: FootballDataClient;
//# sourceMappingURL=footballDataClient.d.ts.map