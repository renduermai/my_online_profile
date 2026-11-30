export function track(event:string,path:string){
 const base=process.env.NEXT_PUBLIC_SUPABASE_URL;
 const endpoint=process.env.NEXT_PUBLIC_ANALYTICS_URL||(base?base.replace(/\/$/,'')+'/functions/v1/profile-analytics':null);
 if(endpoint) void fetch(endpoint,{method:'POST',body:JSON.stringify({event,path}),headers:{'Content-Type':'text/plain'},keepalive:true,credentials:'omit'}).catch(()=>{});
}
