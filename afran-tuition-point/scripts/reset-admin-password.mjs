
import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'node:fs';

const env = readFileSync(
  new URL('../.env.local', import.meta.url),
  'utf8'
);

const url = env.match(/^VITE_SUPABASE_URL=(.+)$/m)?.[1]?.trim();
const key = process.env.SUPABASE_SECRET_KEY;
const password = process.env.ADMIN_NEW_PASSWORD;

if (!url || !key || !password) {
  throw new Error('Missing Supabase configuration.');
}

const supabase = createClient(url, key, {
  auth: {
    persistSession: false,
    autoRefreshToken: false
  }
});

const { data, error } = await supabase.auth.admin.listUsers({
  page: 1,
  perPage: 1000
});

if (error) throw error;

const user = data.users.find(
  u => u.email === 'afran@admin.invalid'
);

if (!user) {
  throw new Error('Afran admin user not found.');
}

const { error: updateError } =
  await supabase.auth.admin.updateUserById(
    user.id,
    { password }
  );

if (updateError) throw updateError;

console.log('SUCCESS: Afran admin password updated.');
console.log('Existing admin permission preserved.');
