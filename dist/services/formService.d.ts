import { Match, TeamForm } from '../types';
export declare class FormService {
    getTeamForm(teamId: number, matches: Match[]): Promise<TeamForm>;
    getFormDifference(homeForm: TeamForm, awayForm: TeamForm): Promise<number>;
    calculateGoalsAverage(form: TeamForm): {
        scored: number;
        conceded: number;
    };
}
export declare const formService: FormService;
//# sourceMappingURL=formService.d.ts.map