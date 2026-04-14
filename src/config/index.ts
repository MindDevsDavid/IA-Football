import 'dotenv/config';

export const config = {
  api: {
    footballData: {
      baseUrl: 'https://api.football-data.org/v4',
      token: process.env.FOOTBALL_DATA_API_KEY || '',
    },
  },
  server: {
    port: parseInt(process.env.PORT || '3000', 10),
  },
  cache: {
    ttl: 60 * 60 * 1000,
  },
  prediction: {
    weights: {
      form: 0.35,
      position: 0.20,
      h2h: 0.25,
      homeAdvantage: 0.10,
      context: 0.10,
    },
  },
};