import {createClient} from '@supabase/supabase-js';
export const backendUrl=process.env.NEXT_PUBLIC_SUPABASE_URL;
const key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
export const db=backendUrl&&key ? createClient(backendUrl,key):null;
export const bucket='profile-private';
