// Trusted build job only. Never expose the publishing key in browser configuration.
import {readFile} from 'node:fs/promises';
import {basename} from 'node:path';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {createClient} from '@supabase/supabase-js';
export const artifacts = JSON.parse(await readFile(new URL('../public-downloads.json', import.meta.url), 'utf8'));
export function artifactFor(name, file) {
  const artifact = artifacts[name];
  if (!artifact || basename(file) !== basename(artifact.path)) throw new Error('Choose a known installer and its matching filename.');
  return artifact;
}
export async function publish(name, file) {
  const artifact = artifactFor(name, file);
  const url = process.env.SUPABASE_DOWNLOADS_URL;
  const key = process.env.SUPABASE_DOWNLOADS_SERVICE_ROLE_KEY;
  if (url !== 'https://gcibsphjcllspzesqqsw.supabase.co' || !key) throw new Error('Public download publishing credentials are missing or target the wrong project.');
  const bytes = await readFile(file);
  if (!bytes.length || bytes.length > 209715200) throw new Error('Installer is empty or exceeds the download bucket limit.');
  const sha = createHash('sha256').update(bytes).digest('hex');
  const client = createClient(url, key, {auth:{persistSession:false,autoRefreshToken:false}});
  const store = client.storage.from('public-downloads');
  for (const [path, body, contentType] of [
    [artifact.path, bytes, artifact.type],
    [artifact.path+'.sha256', `${sha}  ${basename(artifact.path)}\n`, 'text/plain'],
  ]) {
    const {error} = await store.upload(path, body, {upsert:true,cacheControl:'60',contentType});
    if (error) throw new Error(`Public download upload failed: ${error.message}`);
  }
  console.log(`Published ${name}: ${bytes.length} bytes, SHA256 ${sha}`);
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await publish(process.argv[2], process.argv[3]);
}
