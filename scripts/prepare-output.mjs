import {copyFile,rm} from 'node:fs/promises';

const out=new URL('../out/',import.meta.url);
// Next static export requires route parameters even for a completely empty site.
// Strip the fallback route before giving the output directory to the host.
await rm(new URL('__empty__/',out),{recursive:true,force:true});
await copyFile(new URL('../edgeone.json',import.meta.url),new URL('edgeone.json',out));
