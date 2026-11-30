// Request headers are provided by the gateway; never accept an IP from JSON.
// If the deployment gateway provides no client address, store null, not a guessed IP.
export function visitAddress(req:Request):string|null {
 const value=(req.headers.get('x-forwarded-for')||'').split(',')[0].trim();
 return value && value.length<=128 && /^[0-9a-fA-F:.]+$/.test(value)?value:null;
}
export function visitPath(value:unknown):string {
 return typeof value==='string'&&value.startsWith('/')&&!value.startsWith('//')?value.split(/[?#]/)[0].slice(0,500):'/';
}
