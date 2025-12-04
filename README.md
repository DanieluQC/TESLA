# TESLA - EV Operations & Analytics Dashboard

## Objetivo principal del sistema
Proporcionar una interfaz centralizada y profesional para la gestión, monitoreo y análisis de una red de estaciones de carga de vehículos eléctricos (EV). El sistema permite a los operadores visualizar el estado en tiempo real, analizar datos históricos, gestionar alertas y planificar la expansión de la red mediante recomendaciones estratégicas basadas en datos.

## Funcionalidades
*   **Dashboard General (Overview):** Visualización de KPIs en tiempo real (sesiones activas, carga de red, salud del sistema), gráficos de carga de red y mapa de cobertura.
*   **Explorador de Mapa (Map Explorer):** Mapa interactivo con ubicación de estaciones, indicadores de estado (disponible, ocupado, fallo) y detalles rápidos.
*   **Detalle de Estación:** Monitoreo en tiempo real de potencia, historial de sesiones recientes (con lógica de simulación realista y orden cronológico), y predicción de ocupación.
*   **Operaciones en Vivo (Live Ops):** Feed de telemetría en tiempo real y panel de gestión de alertas críticas.
*   **Analítica Histórica:** Análisis de rendimiento y perfiles de uso de las estaciones.
*   **Planificación de Red (Planning):** Módulo de recomendaciones estratégicas para expansión de capacidad y nuevas ubicaciones, basado en datos de utilización.
*   **Internacionalización (I18n):** Soporte completo para Español e Inglés.
*   **Temas:** Soporte para modo Oscuro y Claro.

## Arquitectura
*   **Frontend:** React 18 con TypeScript y Vite para un desarrollo rápido y tipado seguro.
*   **Estilos:** Tailwind CSS v4 para un diseño moderno, responsivo y mantenible (Tema "Cyber-Industrial").
*   **Estado Global:** React Context API:
    *   `TelemetryContext`: Gestiona el flujo de datos de las estaciones en tiempo real.
    *   `ThemeContext`: Gestiona las preferencias de UI (Tema y Idioma).
*   **Enrutamiento:** React Router DOM v6 para la navegación SPA.
*   **Visualización de Datos:** 
    *   `recharts`: Para gráficos analíticos y de series temporales.
    *   `react-leaflet` / `leaflet`: Para la visualización geoespacial interactiva.
*   **Iconografía:** Lucide React.

