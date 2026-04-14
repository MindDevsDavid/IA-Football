"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.formService = exports.FormService = void 0;
class FormService {
    async getTeamForm(teamId, matches) {
        const last5Matches = matches.slice(0, 5);
        const formData = {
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
            let result = 'D';
            if (goalsF !== null && goalsA !== null) {
                if (goalsF > goalsA) {
                    result = 'W';
                    points += 3;
                }
                else if (goalsF < goalsA) {
                    result = 'L';
                }
                else {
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
    async getFormDifference(homeForm, awayForm) {
        return homeForm.formScore - awayForm.formScore;
    }
    calculateGoalsAverage(form) {
        const count = form.last5Matches.length || 1;
        const totalScored = form.last5Matches.reduce((sum, m) => sum + m.goalsFor, 0);
        const totalConceded = form.last5Matches.reduce((sum, m) => sum + m.goalsAgainst, 0);
        return {
            scored: totalScored / count,
            conceded: totalConceded / count,
        };
    }
}
exports.FormService = FormService;
exports.formService = new FormService();
//# sourceMappingURL=formService.js.map