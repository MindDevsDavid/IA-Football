# IA Football - Sistema de Prediccion de Futbol

API y frontend para predecir resultados de partidos de futbol basandose en datos reales de la API de [football-data.org](https://www.football-data.org/).

## Competiciones soportadas

- UEFA Champions League
- Copa Libertadores

## Algoritmo de prediccion

El sistema calcula probabilidades (local, empate, visitante) usando un modelo de scoring ponderado con los siguientes factores:

| Factor | Peso |
|---|---|
| Forma reciente (ultimos 5 partidos) | 35% |
| Head-to-Head (historial directo) | 25% |
| Posicion en tabla | 20% |
| Ventaja de local | 10% |
| Contexto (final, clasificacion) | 10% |

La probabilidad de empate se calcula dinamicamente segun la paridad entre los equipos.

## Requisitos

- Node.js 18+
- API Key gratuita de [football-data.org](https://www.football-data.org/client/register)

## Configuracion

1. Clonar el repositorio
2. Copiar `.env.example` a `.env` y agregar tu API Key:

```bash
cp .env.example .env
```

3. Instalar dependencias:

```bash
npm install
```

## Uso

```bash
# Desarrollo
npm run dev

# Build
npm run build

# Produccion
npm start
```

La aplicacion estara disponible en `http://localhost:3000`.

## API Endpoints

| Metodo | Ruta | Descripcion |
|---|---|---|
| GET | `/health` | Health check |
| GET | `/competitions/:id/matches?days=7` | Partidos proximos de una competicion |
| GET | `/teams` | Equipos y clasificacion |
| POST | `/predict` | Generar prediccion para un partido |

### POST /predict - Body

```json
{
  "homeTeamId": 1,
  "awayTeamId": 2,
  "isFinal": false,
  "isQualified": false,
  "hasRecentCoachChange": false,
  "leagueId": 2001
}
```

## Estructura

```
src/
├── api/             # Cliente de football-data.org (con cache en memoria)
├── config/          # Configuracion centralizada
├── services/        # Logica de prediccion, forma, head-to-head
├── types/           # Tipos TypeScript
public/
├── index.html       # Frontend
├── app.js           # Logica del frontend
├── styles.css       # Estilos
```

## IDs de competiciones

| ID | Competicion |
|---|---|
| 2001 | UEFA Champions League |
| 2152 | Copa Libertadores |
| 2021 | Premier League |
| 2014 | La Liga |
| 2002 | Bundesliga |
| 2019 | Serie A |
| 2015 | Ligue 1 |
| 2013 | Brasileirao Serie A |
