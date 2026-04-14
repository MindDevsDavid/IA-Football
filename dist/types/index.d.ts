export interface Team {
    id: number;
    name: string;
    shortName: string;
    tla: string;
    crest: string;
}
export interface League {
    id: number;
    name: string;
    country: string;
    code: string;
}
export interface Match {
    id: number;
    competition: League;
    utcDate: string;
    status: 'SCHEDULED' | 'TIMED' | 'IN_PLAY' | 'FINISHED' | 'POSTPONED' | 'CANCELLED';
    homeTeam: Team;
    awayTeam: Team;
    score: {
        fullTime: {
            home: number | null;
            away: number | null;
        };
        halfTime: {
            home: number | null;
            away: number | null;
        };
    };
}
export interface Standing {
    position: number;
    playedGames: number;
    won: number;
    drawn: number;
    lost: number;
    points: number;
    goalsFor: number;
    goalsAgainst: number;
    goalDifference: number;
    team: Team;
}
export interface TeamForm {
    teamId: number;
    last5Matches: {
        result: 'W' | 'D' | 'L';
        goalsFor: number;
        goalsAgainst: number;
    }[];
    formScore: number;
}
export interface HeadToHead {
    homeTeamId: number;
    awayTeamId: number;
    totalMatches: number;
    homeWins: number;
    awayWins: number;
    draws: number;
}
export interface TeamInjuries {
    teamId: number;
    players: {
        name: string;
        type: 'SUSPENDED' | 'INJURED';
        reason: string;
        startDate: string;
        endDate?: string;
    }[];
    count: number;
}
export interface PredictionInput {
    homeTeamId: number;
    awayTeamId: number;
    isFinal: boolean;
    isQualified: boolean;
    hasRecentCoachChange: boolean;
    leagueId?: number;
}
export interface PredictionOutput {
    homeTeamProbability: number;
    awayTeamProbability: number;
    drawProbability: number;
    recommendedBet?: 'HOME' | 'AWAY' | 'DRAW';
    confidence: 'LOW' | 'MEDIUM' | 'HIGH';
    features: {
        name: string;
        homeValue: number | string;
        awayValue: number | string;
    }[];
}
//# sourceMappingURL=index.d.ts.map