# IA Football - Sistema de Predicción

Proyecto de IA para predecir resultados de partidos de fútbol.

## Requisitos

- Node.js 18+
- TypeScript

## Configuración

1. Obtener API Key gratuita en https://www.football-data.org/client/register
2. Copiar `.env.example` a `.env` y agregar la API Key:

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

# Producción
npm start
```

## Estructura

```
src/
├── api/           #Clientes externos
├── config/        #Configuración
├── models/        #Modelos ML
├── services/      #Lógica de negocio
├── types/         #Tipos TypeScript
└── utils/         #Utilidades
```