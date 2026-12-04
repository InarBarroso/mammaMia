# Despliegue de Mamma Mia en Internet (Render + dominio propio)

Guía del proceso completo, desde el proyecto en local hasta la web publicada en un dominio propio.
Dominio: `mammamiadeusto.es` (registrado en Hostalia). Servicio de Render: `mammamia`.
Si Render asigna otra dirección (p. ej. `mammamia-xxxx.onrender.com`), usad esa en lugar de
`mammamia.onrender.com` en todo el documento.

```
Navegador ──► DNS (Hostalia) ──► Render (HTTPS, certificado) ──► gunicorn ──► Django ──► db.sqlite3 / media/
   www.mammamiadeusto.es   CNAME → mammamia.onrender.com
   mammamiadeusto.es       A     → 216.24.57.1
```

## 1. Hosting elegido: Render (plan gratuito)

- Despliega directamente desde el repositorio de GitHub y vuelve a desplegar en cada push a `main`.
- El plan gratuito admite dominio propio y Render emite y renueva el certificado HTTPS.
- Las variables de entorno (secretos y configuración) se guardan en el panel, fuera del código.
- No hay que montar servidor ni proxy inverso: Render recibe el tráfico y lo pasa a gunicorn.

Limitaciones del plan gratuito (ver apartado 8): el disco no se conserva y el servicio se duerme
tras 15 minutos sin visitas.

Alternativas valoradas:
- **Hosting web de Hostalia**: solo admite PHP (sin Python ni SSH), así que no puede ejecutar Django.
- **Servidor Cloud de Hostalia / VPS**: funcionaría, pero hay que instalar y mantener a mano Python,
  gunicorn, nginx como proxy inverso, certificados y cortafuegos. Demasiado riesgo para el plazo.
- **PythonAnywhere**: disco persistente, pero el dominio propio requiere plan de pago.

Resultado: **dominio en Hostalia** (registrador y DNS) y **aplicación en Render**.

## 2. Cambios hechos en el proyecto

| Fichero | Cambio | Por qué |
|---|---|---|
| `mammaMia/settings.py` | `SECRET_KEY`, `DEBUG` y `ALLOWED_HOSTS` se leen de variables de entorno | No dejar secretos en el código y separar local / producción |
| `mammaMia/settings.py` | `CSRF_TRUSTED_ORIGINS`, `SECURE_PROXY_SSL_HEADER`, cookies `Secure` | Los formularios POST funcionan por HTTPS detrás del proxy de Render |
| `mammaMia/settings.py` | WhiteNoise, `STATIC_ROOT`, `STORAGES` | Servir CSS e imágenes de `static/` (y el admin) con `DEBUG=False` |
| `mammaMia/settings.py` | `MAILERS` solo con `DEBUG=True` | La app no envía correo; el backend de consola no es válido en producción |
| `mammaMia/urls.py` | `/media/` servido con `django.views.static.serve` | `static()` solo funciona con `DEBUG=True`; sin esto las fotos de pizzas no se ven |
| `restaurante/templates/cover.html` | `{% static %}` en vez de `../static/...` | Rutas correctas a los estáticos |
| `requirements.txt` | Dependencias con versión fija | Render instala exactamente lo mismo que probamos |
| `.python-version` | `3.14` | Versión de Python en Render (Django 6.1 admite 3.12–3.15) |
| `render.yaml` | Blueprint del servicio | Configuración del despliegue guardada en el repo |
| `.env.example` | Plantilla de variables | Cada uno crea su `.env` local |
| `.gitignore` | `.env`, `__pycache__/`, `staticfiles/`, entornos virtuales | No subir secretos ni ficheros generados |

## 3. Variables de entorno

| Variable | Local (`.env`) | Render |
|---|---|---|
| `DJANGO_DEBUG` | `True` | `False` |
| `DJANGO_SECRET_KEY` | cualquier texto largo | la genera Render (`generateValue`) |
| `DJANGO_ALLOWED_HOSTS` | `localhost,127.0.0.1` | `mammamiadeusto.es,www.mammamiadeusto.es` |
| `RENDER_EXTERNAL_HOSTNAME` | — | la pone Render sola (`mammamia.onrender.com`) |

La `SECRET_KEY` que había antes en `settings.py` está en el historial público de GitHub, por eso
en producción se usa una nueva que solo existe en Render.

## 4. Trabajar en local después de estos cambios

Cada miembro del equipo, una vez:

```bash
pip install -r requirements.txt
copy .env.example .env        # en Windows (en Linux/macOS: cp .env.example .env)
python manage.py runserver
```

Si falta el `.env`, Django avisa con el error "Falta la variable de entorno DJANGO_SECRET_KEY".

Para probar en local como en producción:

```bash
set DJANGO_DEBUG=False           # PowerShell: $env:DJANGO_DEBUG="False"
python manage.py check --deploy
python manage.py collectstatic --no-input
```

`check --deploy` debe dar solo dos avisos esperados:
- `security.W008` (SECURE_SSL_REDIRECT): no hace falta, Render ya redirige HTTP → HTTPS.
- `security.W004` (HSTS): no se activa a propósito; obliga a los navegadores a usar siempre HTTPS
  en ese dominio y es difícil de deshacer si algo falla.

## 5. Publicar en Render

1. Crear una cuenta en <https://render.com> (con GitHub) y dar acceso al repositorio
   `InarBarroso/mammaMia` (tiene que hacerlo alguien con permisos sobre el repo).
2. **New > Blueprint** y elegir el repositorio. Render lee `render.yaml`:
   - Build: `pip install -r requirements.txt && python manage.py collectstatic --no-input && python manage.py migrate`
   - Start: `gunicorn mammaMia.wsgi:application`
   - Plan `free`, región Frankfurt.
3. Render pide el valor de `DJANGO_ALLOWED_HOSTS`: poned el dominio (`mammamiadeusto.es,www.mammamiadeusto.es`)
   o, si aún no lo tenéis, `localhost` y lo cambiáis luego en **Environment**.
4. **Deploy** y esperar a que el log indique que el servicio está *live*.
5. Comprobar `https://mammamia.onrender.com`: portada, pizzas con foto, masas, login y panel,
   comprar una pizza y el admin (`/admin/`) con su CSS.

Captura para la memoria: log del deploy y la web funcionando en `onrender.com`.

## 6. Dominio en Hostalia

Primero se intentó con el GitHub Student Developer Pack (dominio .me gratis), pero los beneficios
tardan hasta 72 horas en activarse tras la aprobación y no llegaban para la entrega.
Se registró `mammamiadeusto.es` en Hostalia (<https://panel.hostalia.com>):

1. Contratar solo el dominio. Si se contrata también un plan de hosting, cancelarlo en
   **Cancelación de contratos** (sin tocar "Plan Dominio" ni "Servicios del Plan Dominio").
2. Mantener los servidores DNS de Hostalia: la zona DNS se edita desde su panel (menú **DNS**).
3. Datos de contacto reales (lo exige el registro de dominios).

## 7. Configurar DNS

### 7.1 En Render
Servicio > **Settings > Custom Domains > Add**: `www.mammamiadeusto.es`.
Render añade también `mammamiadeusto.es` y redirige uno al otro.

### 7.2 En Hostalia
Panel > **DNS** > `mammamiadeusto.es`. En "Nueva entrada", el campo *Entrada* es lo que va delante
de `.mammamiadeusto.es` (vacío = el dominio raíz, `@`).

1. Borrar o editar los registros que trae por defecto en el raíz y en `www` (apuntan a servidores
   de Hostalia). Borrar también cualquier `AAAA` (Render solo usa IPv4).
   No tocar los registros `MX` ni `TXT`.
2. Dejar estos registros:

| Entrada | Tipo | Valor |
|---|---|---|
| *(vacía)* | A | `216.24.57.1` |
| `www` | CNAME | `mammamia.onrender.com` |

Si el panel no acepta el CNAME, probar con punto final (`mammamia.onrender.com.`).

- **A** asocia un nombre a una IP. Se usa en el dominio raíz porque ahí no se permite CNAME.
- **CNAME** hace que un nombre sea alias de otro: si Render cambia sus IPs, `www` sigue funcionando.
- **TTL** es cuánto tiempo guardan los servidores DNS la respuesta en caché; los cambios pueden
  tardar en verse hasta que caduca.

### 7.3 Verificar
1. En Render, **Verify** en cada dominio. Si falla, esperar unos minutos (propagación) y repetir.
2. Render emite el certificado HTTPS automáticamente.
3. En **Environment**, `DJANGO_ALLOWED_HOSTS=mammamiadeusto.es,www.mammamiadeusto.es` (si no estaba), y guardar
   para que se vuelva a desplegar. Sin esto Django responde "Bad Request (400)".

Comprobaciones (capturas para la memoria):

```bash
nslookup www.mammamiadeusto.es         # alias de mammamia.onrender.com
nslookup mammamiadeusto.es             # 216.24.57.1
curl -I http://www.mammamiadeusto.es   # redirección (301/308) a https://
curl -I https://www.mammamiadeusto.es  # 200
```

Propagación desde varios países: <https://dnschecker.org>.

## 8. Limitaciones conocidas

- **Datos que se pierden**: el disco del plan gratuito no se conserva. Al reiniciar, redesplegar o
  dormirse el servicio, `db.sqlite3` y `media/` vuelven a lo que hay en el repositorio. Las compras,
  cambios de stock, pizzas nuevas y fotos subidas desde la web desaparecen. Para cambiar los datos
  "oficiales", hacerlo en local y subir `db.sqlite3` y `media/` al repo.
  Solución definitiva (fuera del alcance): base de datos PostgreSQL y almacenamiento externo para fotos.
- **Arranque lento**: tras 15 minutos sin visitas el servicio se duerme y la siguiente visita tarda
  alrededor de un minuto. Abrir la web un rato antes de la demo.
- **Fotos servidas por Django** (`serve()`): suficiente para poco tráfico, no para una web real.
- **Dominio**: contratado por un año en Hostalia; revisar la renovación automática si no se va a mantener.
- **Repositorio público**: `db.sqlite3` incluye la tabla `User` con las contraseñas sin cifrar.
  Cambiadlas antes de publicar.

## 9. Actualizar la web

Cada `git push` a `main` vuelve a desplegar automáticamente (ver **Events** en Render).
