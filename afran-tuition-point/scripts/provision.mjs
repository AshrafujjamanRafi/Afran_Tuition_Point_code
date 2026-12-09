import {createClient} from '@supabase/supabase-js';
const {VITE_SUPABASE_URL,SUPABASE_SERVICE_ROLE_KEY,ADMIN_INITIAL_PASSWORD}=process.env;
if(!VITE_SUPABASE_URL||!SUPABASE_SERVICE_ROLE_KEY||!ADMIN_INITIAL_PASSWORD) throw Error('Set server-side provisioning variables first.');
const db=createClient(VITE_SUPABASE_URL,SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false}});
const existing=await db.from('admin_users').select('id'); if(existing.error) throw existing.error; if(existing.data.length) throw Error('Administrator already provisioned.');
const {data,error}=await db.auth.admin.createUser({email:'afran@admin.invalid',password:ADMIN_INITIAL_PASSWORD,email_confirm:true}); if(error) throw error;
const result=await db.from('admin_users').insert({id:data.user.id}); if(result.error){await db.auth.admin.deleteUser(data.user.id);throw result.error;} console.log('Administrator provisioned. Change the initial password after login.');
