const { execSync } = require('child_process');
const fs = require('fs');

const envContent = fs.readFileSync('.env.local', 'utf8');
const lines = envContent.split('\n');
const envs = {};
for (const line of lines) {
  const [k, ...v] = line.split('=');
  if (k && v.length) envs[k.trim()] = v.join('=').trim();
}

for (const key of ['SUPABASE_URL', 'SUPABASE_ANON_KEY', 'VITE_SUPABASE_URL', 'VITE_SUPABASE_ANON_KEY']) {
  if (envs[key]) {
    for (const target of ['production', 'preview', 'development']) {
      try {
        console.log(`Adding ${key} to ${target}...`);
        execSync(`npx vercel env add ${key} ${target} --force`, {
          input: envs[key],
          stdio: ['pipe', 'inherit', 'inherit']
        });
      } catch (e) {
        console.error(`Failed to add ${key} to ${target}`);
      }
    }
  }
}
console.log('Finished setting up Vercel environment variables.');
