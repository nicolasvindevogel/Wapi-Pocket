import {cp,rm} from 'node:fs/promises';
const dest=new URL('../dist/',import.meta.url);
await rm(dest,{recursive:true,force:true});
await cp(new URL('../public/',import.meta.url),dest,{recursive:true});
console.log('Build prêt : dist/');
