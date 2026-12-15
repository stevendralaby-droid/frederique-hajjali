// Site de Frédérique Hajjali : fichiers statiques + envoi des formulaires vers sa boîte Gmail.
import { EmailMessage } from "cloudflare:email";

const MAX_LEN = 500;

function clean(v) {
  return String(v ?? "").replace(/[\r\n]+/g, " ").trim().slice(0, MAX_LEN);
}

function b64utf8(s) {
  const bytes = new TextEncoder().encode(s);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
}

function wrap76(s) {
  return s.replace(/.{1,76}/g, "$&\r\n");
}

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function handleForm(request, env) {
  let data;
  try {
    data = await request.json();
  } catch {
    return json({ ok: false, error: "bad_request" }, 400);
  }
  // Pièges à robots : champ caché rempli ou envoi trop rapide.
  if (data.website || (Number(data.elapsed) > 0 && Number(data.elapsed) < 2500)) {
    return json({ ok: true });
  }
  const form = data.form === "contact" ? "contact" : data.form === "subscribe" ? "subscribe" : null;
  if (!form) return json({ ok: false, error: "bad_form" }, 400);

  const f = data.fields || {};
  const email = clean(f.email);
  if (!EMAIL_RE.test(email)) return json({ ok: false, error: "bad_email" }, 400);

  let subject, lines;
  if (form === "contact") {
    const nom = clean(f.nom), tel = clean(f.telephone), age = clean(f.age);
    if (!nom || !tel) return json({ ok: false, error: "missing" }, 400);
    subject = `Nouvelle demande de contact : ${nom}`;
    lines = [
      "Nouvelle demande envoyée depuis le formulaire de contact du site.",
      "",
      `Nom : ${nom}`,
      `Téléphone : ${tel}`,
      `E-mail : ${email}`,
      `Âge du patient : ${age || "non précisé"}`,
    ];
  } else {
    subject = `Nouveau message depuis le site : ${email}`;
    lines = [
      "Une personne a laissé son adresse e-mail dans le formulaire en bas de page du site.",
      "",
      `E-mail : ${email}`,
    ];
  }
  const page = clean(data.page);
  lines.push("", `Page : ${page || "inconnue"}`, `Date : ${new Date().toLocaleString("fr-FR", { timeZone: "Europe/Paris" })}`,
    "", "Pour répondre, utilisez simplement « Répondre » : la réponse partira vers l'adresse du visiteur.");

  const from = env.MAIL_FROM;
  const to = env.MAIL_TO;
  const raw = [
    `From: "Site Frederique Hajjali" <${from}>`,
    `To: ${to}`,
    `Reply-To: ${email}`,
    `Subject: =?UTF-8?B?${b64utf8(subject)}?=`,
    `Date: ${new Date().toUTCString()}`,
    `Message-ID: <${crypto.randomUUID()}@${from.split("@")[1]}>`,
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=UTF-8",
    "Content-Transfer-Encoding: base64",
    "",
    wrap76(b64utf8(lines.join("\r\n"))),
  ].join("\r\n");

  try {
    await env.MAIL.send(new EmailMessage(from, to, raw));
    return json({ ok: true });
  } catch (e) {
    console.log("send_email error", String(e && e.message || e));
    return json({ ok: false, error: "send_failed" }, 502);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname === "www.frederiquehajjalihypnose.fr") {
      url.hostname = "frederiquehajjalihypnose.fr";
      return Response.redirect(url.toString(), 301);
    }
    const REDIRECTS = {
      "/hypnose-enfant-region-besancon": "/hypnose-pour-enfant",
      "/services-de-therapie-approche-bienveillante": "/contact-bien-etre",
    };
    const path = url.pathname.replace(/\/+$/, "");
    if (REDIRECTS[path]) {
      return Response.redirect(`https://frederiquehajjalihypnose.fr${REDIRECTS[path]}`, 301);
    }
    if (url.pathname === "/api/contact") {
      if (request.method !== "POST") return json({ ok: false }, 405);
      return handleForm(request, env);
    }
    return env.ASSETS.fetch(request);
  },
};
