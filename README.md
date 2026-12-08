# SMTP Tester

Aplicación web sencilla para **probar servidores SMTP**: verifica la conexión y autenticación, y envía correos de prueba viendo el log completo de la conversación SMTP.

Construida con [Express](https://expressjs.com/) y [Nodemailer](https://nodemailer.com/).

## Características

- Prueba de conexión y autenticación (`verify`) sin enviar correo.
- Envío de correos con remitente, nombre, destinatarios (To/CC/BCC), Reply-To y asunto.
- Cuerpo en texto plano o HTML.
- Adjuntos múltiples (hasta ~10 MB por petición).
- Modos de seguridad: SSL/TLS, STARTTLS o sin cifrado.
- Opción para aceptar certificados no válidos (útil en servidores de prueba).
- Log detallado de la sesión SMTP, con las credenciales ocultas.
- Opción de recordar la configuración en el navegador (la contraseña nunca se guarda).

## Requisitos

- Node.js 18 o superior

## Instalación y uso

```bash
git clone https://github.com/danielboggianosa/smtp-email-server-tester.git
cd smtp-email-server-tester
npm install
npm start
```

Abre <http://localhost:3000> en el navegador.

Para usar otro puerto:

```bash
PORT=8080 npm start
```

## Configuración SMTP

| Campo | Descripción |
|-------|-------------|
| Host | Servidor SMTP, p. ej. `smtp.gmail.com` |
| Puerto | Normalmente `465` (SSL), `587` (STARTTLS) o `25` |
| Seguridad | `SSL/TLS`, `STARTTLS` o `Ninguna` |
| Usuario / Contraseña | Credenciales de autenticación (opcionales) |
| Aceptar certificados no válidos | Desactiva la validación del certificado TLS |

## API

Ambos endpoints reciben JSON y devuelven `{ ok, message, logs, ... }`.

### `POST /api/verify`

```json
{
  "smtp": { "host": "smtp.ejemplo.com", "port": 587, "security": "starttls", "user": "usuario", "pass": "secreto", "allowInsecure": false }
}
```

### `POST /api/send`

```json
{
  "smtp": { "host": "smtp.ejemplo.com", "port": 587, "security": "starttls", "user": "usuario", "pass": "secreto" },
  "mail": {
    "from": "no-reply@ejemplo.com",
    "fromName": "Pruebas",
    "to": "destino@ejemplo.com",
    "cc": "",
    "bcc": "",
    "replyTo": "",
    "subject": "Prueba SMTP",
    "body": "Hola, este es un correo de prueba.",
    "isHtml": false,
    "attachments": [{ "name": "archivo.txt", "data": "<base64>" }]
  }
}
```

La respuesta incluye `messageId`, `accepted`, `rejected` y `response` del servidor.

## Seguridad

Esta herramienta está pensada para uso local o en redes de confianza. Las credenciales se envían al servidor Node en cada petición y no se almacenan. No la expongas públicamente sin añadir autenticación.

## Estructura

```
├── server.js          # Servidor Express + endpoints SMTP
├── public/index.html  # Interfaz web
└── package.json
```
