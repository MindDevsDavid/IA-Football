import { PredictionInput, PredictionOutput } from '../types';
export declare class PredictionService {
    private weights;
    predict(input: PredictionInput): Promise<PredictionOutput>;
    private extractTeamFeatures;
    private calculateTeamScore;
    private determineConfidence;
    private getRecommendedBet;
    private buildFeatures;
}
export declare const predictionService: PredictionService;
//# sourceMappingURL=predictionService.d.ts.map