import express from 'express';
import nodemailer from 'nodemailer';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '10mb' }));
app.use(express.static('public'));

function buildTransport(smtp, logs) {
  const port = Number(smtp.port) || 587;
  return nodemailer.createTransport({
    host: smtp.host,
    port,
    secure: smtp.security === 'ssl',
    requireTLS: smtp.security === 'starttls',
    ignoreTLS: smtp.security === 'none',
    auth: smtp.user ? { user: smtp.user, pass: smtp.pass } : undefined,
    tls: { rejectUnauthorized: !smtp.allowInsecure },
    connectionTimeout: 15000,
    greetingTimeout: 15000,
    socketTimeout: 20000,
    logger: {
      info: (...a) => logs.push(fmt(a)),
      debug: (...a) => logs.push(fmt(a)),
      warn: (...a) => logs.push(fmt(a)),
      error: (...a) => logs.push(fmt(a)),
      trace: () => {},
      fatal: (...a) => logs.push(fmt(a)),
    },
    debug: true,
  });
}

function fmt(args) {
  const [meta, msg, ...rest] = args;
  let s = typeof msg === 'string' ? msg : String(meta);
  rest.forEach((r) => (s = s.replace(/%s/, r)));
  // Hide credentials in AUTH exchange
  return s.replace(/(AUTH (PLAIN|LOGIN)\s+)\S+/i, '$1*****').replace(/^(C:\s+)[A-Za-z0-9+/=]{12,}$/m, '$1*****');
}

app.post('/api/verify', async (req, res) => {
  const logs = [];
  try {
    const t = buildTransport(req.body.smtp || {}, logs);
    await t.verify();
    res.json({ ok: true, message: 'Conexión y autenticación correctas', logs });
  } catch (e) {
    res.json({ ok: false, message: e.message, code: e.code, logs });
  }
});

app.post('/api/send', async (req, res) => {
  const logs = [];
  const { smtp = {}, mail = {} } = req.body;
  try {
    const t = buildTransport(smtp, logs);
    const info = await t.sendMail({
      from: mail.fromName ? `"${mail.fromName}" <${mail.from}>` : mail.from,
      to: mail.to,
      cc: mail.cc || undefined,
      bcc: mail.bcc || undefined,
      replyTo: mail.replyTo || undefined,
      subject: mail.subject,
      [mail.isHtml ? 'html' : 'text']: mail.body,
      attachments: (mail.attachments || []).map((a) => ({
        filename: a.name,
        content: a.data,
        encoding: 'base64',
      })),
    });
    res.json({
      ok: true,
      message: 'Correo enviado',
      messageId: info.messageId,
      accepted: info.accepted,
      rejected: info.rejected,
      response: info.response,
      logs,
    });
  } catch (e) {
    res.json({ ok: false, message: e.message, code: e.code, response: e.response, logs });
  }
});

app.listen(PORT, () => console.log(`SMTP tester en http://localhost:${PORT}`));
