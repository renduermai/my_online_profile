export function track(event:string,path:string){
 const endpoint=process.env.NEXT_PUBLIC_ANALYTICS_URL;
 if(endpoint) void fetch(endpoint,{method:'POST',body:JSON.stringify({event,path}),headers:{'Content-Type':'text/plain'},keepalive:true,credentials:'omit'}).catch(()=>{});
}
