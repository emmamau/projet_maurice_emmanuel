const fs = require('fs');
const path = require('path');

// Récupère l'hôte fourni par Render (ex: "pollution-api-7xsa" ou "pollution-api-7xsa.onrender.com")
// ou une URL complète si API_URL est spécifiée
const rawEnv = (process.env.API_HOST || process.env.API_URL || '').trim();

if (!rawEnv) {
  console.error(
    '[set-env] Erreur : la variable d\'environnement API_HOST ou API_URL est requise pour le build.'
  );
  process.exit(1);
}

let fullUrl = '';
if (rawEnv.startsWith('http://') || rawEnv.startsWith('https://')) {
  fullUrl = rawEnv;
} else {
  const host = rawEnv.split(':')[0];
  fullUrl = host.endsWith('.onrender.com')
    ? `https://${host}`
    : `https://${host}.onrender.com`;
}

const cleanBaseUrl = fullUrl.trim().replace(/\/+$/, '');
const apiUrl = cleanBaseUrl.endsWith('/api') ? cleanBaseUrl : `${cleanBaseUrl}/api`;

const envContent = `export const environment = {
  production: true,
  apiUrl: '${apiUrl}'
};
`;

const targetPath = path.join(__dirname, 'src', 'environments', 'environment.ts');
fs.writeFileSync(targetPath, envContent, 'utf8');
console.log(`[set-env] Configuration dynamique injectée dans environment.ts -> apiUrl = ${apiUrl}`);
