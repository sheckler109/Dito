// Genera el GOOGLE_REFRESH_TOKEN una sola vez.
// Uso:
//   node --env-file=.env.local scripts/google-auth.mjs
// Requisitos:
//   - GOOGLE_CLIENT_ID y GOOGLE_CLIENT_SECRET llenos en .env.local
//   - En Google Cloud Console, el cliente OAuth debe tener registrado
//     el redirect URI "http://localhost" (Authorized redirect URIs).

import { OAuth2Client } from "google-auth-library";
import readline from "node:readline";

const CLIENT_ID = process.env.GOOGLE_CLIENT_ID?.trim();
const CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET?.trim();

if (!CLIENT_ID || !CLIENT_SECRET) {
  console.error("Falta GOOGLE_CLIENT_ID o GOOGLE_CLIENT_SECRET en .env.local.");
  console.error("Ejecuta: node --env-file=.env.local scripts/google-auth.mjs");
  process.exit(1);
}

const REDIRECT_URI = "http://localhost";
const oauth2Client = new OAuth2Client(
  CLIENT_ID,
  CLIENT_SECRET,
  REDIRECT_URI,
);

const authUrl = oauth2Client.generateAuthUrl({
  access_type: "offline",
  prompt: "consent",
  scope: ["https://www.googleapis.com/auth/calendar.events"],
});

console.log("\n1. Abre esta URL e inicia sesión con tu cuenta de Google:");
console.log("\n   " + authUrl + "\n");

console.log(
  '2. Google te redirigirá a "http://localhost/?code=...&scope=...".',
);
console.log(
  '   Copia el valor de "code" (todo lo que va después de "code=" y antes de "&scope").\n',
);

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const code = await new Promise((resolve) =>
  rl.question("3. Pega aquí el código de autorización: ", resolve),
);
rl.close();

try {
  const { tokens } = await oauth2Client.getToken(code.trim());

  if (!tokens.refresh_token) {
    console.error(
      "\nNo se obtuvo un refresh_token. Asegúrate de que el cliente OAuth tenga",
    );
    console.error(
      'registrado el redirect URI "http://localhost" y de haber autorizado el consentimiento completo.',
    );
    process.exit(1);
  }

  console.log("\n✅ Listo. Copia esta línea en .env.local:\n");
  console.log("GOOGLE_REFRESH_TOKEN=" + tokens.refresh_token + "\n");
} catch (error) {
  console.error(
    "\nError al intercambiar el código:",
    error instanceof Error ? error.message : error,
  );
  process.exit(1);
}
