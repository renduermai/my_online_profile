import {copyFile,rm} from 'node:fs/promises';

const dir=process.env.PROFILE_DIST_DIR||'out';
const out=new URL('../'+dir+'/',import.meta.url);
// Next static export requires route parameters even for a completely empty site.
// Strip the fallback route before giving the output directory to the host.
await rm(new URL('__empty__/',out),{recursive:true,force:true});
// Preview builds are local-only and must never look like a deployable release.
if(dir==='out')await copyFile(new URL('../edgeone.json',import.meta.url),new URL('edgeone.json',out));
