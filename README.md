# Sistema de Mensajería en Tiempo Real - Cross Platform

Este proyecto implementa un sistema de mensajería en tiempo real que funciona tanto en web (React.js) como en dispositivos móviles (React Native/Expo) utilizando un backend unificado en **Supabase**.

## Estructura del Monorepo
- `web/`: Aplicación React.js para navegadores.
- `mobile/`: Aplicación React Native (Expo) para Android/iOS.
- `supabase/`: Migraciones SQL, funciones RPC y scripts de datos de prueba.
- `database_schema.txt`: Documentación detallada del esquema de base de datos.

## Configuración Rápida

### Backend (Supabase)
1. Ejecuta las migraciones en `supabase/migrations/` en orden correlativo.
2. Ejecuta `supabase/seed_data/generate_test_data.sql` para poblar la base de datos con 4 usuarios y cientos de mensajes.

### Web
1. `cd web`
2. `npm install`
3. `npm start`

### Mobile
1. `cd mobile`
2. `npm install`
3. `npx expo start`

## Requisitos Técnicos Cumplidos
- **Realtime**: Sincronización instantánea mediante canales de Supabase.
- **Paginación**: Mensajes agrupados por fecha (gestionado por RPC).
- **Seguridad**: RLS habilitado en todas las tablas.
- **Cross-Platform**: Misma lógica de negocio aplicada en Web y Mobile.
