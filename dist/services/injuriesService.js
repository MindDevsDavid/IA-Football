"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.injuriesService = exports.InjuriesService = void 0;
const mockInjuries = {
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
class InjuriesService {
    constructor() {
        this.cache = new Map();
    }
    async getTeamInjuries(teamId) {
        if (this.cache.has(teamId)) {
            return this.cache.get(teamId);
        }
        const injuries = mockInjuries[teamId] || { teamId, players: [], count: 0 };
        this.cache.set(teamId, injuries);
        return injuries;
    }
    calculateInjuryPenalty(injuries) {
        return injuries.count * -5;
    }
    async updateInjuries(teamId, injuries) {
        this.cache.set(teamId, injuries);
    }
}
exports.InjuriesService = InjuriesService;
exports.injuriesService = new InjuriesService();
//# sourceMappingURL=injuriesService.js.map