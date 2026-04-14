import 'dotenv/config';
export declare const config: {
    api: {
        footballData: {
            baseUrl: string;
            token: string;
        };
    };
    server: {
        port: number;
    };
    cache: {
        ttl: number;
    };
    prediction: {
        weights: {
            formLast5: number;
            tablePosition: number;
            injuries: number;
            h2h: number;
            isFinal: number;
            isQualified: number;
            coachChange: number;
        };
    };
};
//# sourceMappingURL=index.d.ts.map