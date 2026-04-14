import { HeadToHead } from '../types';
export declare class H2HService {
    getHeadToHead(homeTeamId: number, awayTeamId: number): Promise<HeadToHead>;
    calculateH2HAdvantage(h2h: HeadToHead): number;
}
export declare const h2hService: H2HService;
//# sourceMappingURL=h2hService.d.ts.map