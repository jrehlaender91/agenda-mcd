# Agenda · Medios y Cultura Digital (agenda-mcd)

Agenda pública de eventos y noticias del departamento, con panel de administración. Todo el texto está en español.

**Sitio:** https://jrehlaender91.github.io/agenda-mcd/

## Cómo correrlo

HTML, CSS y JavaScript sin framework, build ni dependencias:

```bash
python3 -m http.server 8000
```

El sitio local usa la base de datos real: lo que guardes en `admin.html` se publica.

## Estructura

- `common.js`: configuración y utilidades compartidas, en el objeto global `AGENDA`; se carga antes que los demás scripts
- `index.html` + `app.js`: agenda pública
- `noticias.html` + `noticias.js`: noticias
- `admin.html` + `admin.js`: panel para crear, editar y borrar
- `supabase/functions/agenda-ics/`: calendario suscribible (.ics)

Tablas en Supabase: `agenda_events`, `agenda_posts`, `agenda_admins`.

## Reglas

- **Texto de la base:** pásalo por `AGENDA.esc` antes de ponerlo en HTML, los enlaces por `AGENDA.safeUrl` y el texto con formato por `AGENDA.mdToHtml`.
- **Horas:** siempre en hora de Monterrey (UTC-6, sin horario de verano). Usa las funciones de fecha de `common.js`.
- **Clave de Supabase:** la de `common.js` es pública a propósito. La seguridad depende de las políticas de la base. Nunca pongas aquí una clave `service_role` o `sb_secret_`.
- **Categorías, carreras y estados:** se definen en `common.js`. Si cambias `lc`, `ltm`, `cancelado` o `reprogramado`, actualiza también `agenda-ics`.

## Claude Code

Un hook (`.claude/hooks/check.sh`) revisa la sintaxis antes de que Claude termine. `.mcp.json` conecta con Supabase en solo lectura.
