import { TeamInjuries } from '../types';
export declare class InjuriesService {
    private cache;
    getTeamInjuries(teamId: number): Promise<TeamInjuries>;
    calculateInjuryPenalty(injuries: TeamInjuries): number;
    updateInjuries(teamId: number, injuries: TeamInjuries): Promise<void>;
}
export declare const injuriesService: InjuriesService;
//# sourceMappingURL=injuriesService.d.ts.map