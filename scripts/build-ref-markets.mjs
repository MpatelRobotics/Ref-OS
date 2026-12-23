import {existsSync,readFileSync} from 'node:fs';
import {cp,mkdir,rm} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import path from 'node:path';
const root=process.cwd(),project=path.join(root,'ref-markets');
const env={...process.env,NEXT_TELEMETRY_DISABLED:'1'};
if(existsSync(path.join(root,'.env'))){for(const line of readFileSync(path.join(root,'.env'),'utf8').split(/\r?\n/)){const match=line.match(/^\s*(VITE_SUPABASE_URL|VITE_SUPABASE_ANON_KEY)\s*=\s*(.*?)\s*$/);if(match&&!env[match[1]])env[match[1]]=match[2].replace(/^['"]|['"]$/g,'');}}
env.NEXT_PUBLIC_SUPABASE_URL=env.VITE_SUPABASE_URL||env.NEXT_PUBLIC_SUPABASE_URL||'';
env.NEXT_PUBLIC_SUPABASE_ANON_KEY=env.VITE_SUPABASE_ANON_KEY||env.NEXT_PUBLIC_SUPABASE_ANON_KEY||'';
if(!env.NEXT_PUBLIC_SUPABASE_URL||!env.NEXT_PUBLIC_SUPABASE_ANON_KEY)throw Error('REF needs the same public Supabase URL and publishable key as REF-OS. No service-role key is used.');
const npm=process.platform==='win32'?'npm.cmd':'npm';
if(!existsSync(path.join(project,'node_modules','next','package.json'))){const installed=spawnSync(npm,['ci','--ignore-scripts'],{cwd:project,env,stdio:'inherit',shell:process.platform==='win32'});if(installed.status!==0)process.exit(installed.status||1);}
const built=spawnSync(process.execPath,[path.join(project,'node_modules/next/dist/bin/next'),'build','--webpack'],{cwd:project,env,stdio:'inherit'});if(built.status!==0)process.exit(built.status||1);
const target=path.resolve(root,'dist','ref');if(target!==path.join(root,'dist','ref'))throw Error('Unexpected export target.');
await mkdir(path.dirname(target),{recursive:true});await rm(target,{recursive:true,force:true});await cp(path.join(project,'out'),target,{recursive:true});
console.log('Standalone REF Next.js export ready at /ref/. No private credentials included.');
