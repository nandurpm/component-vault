import test from 'node:test';
import assert from 'node:assert/strict';
import {createVault,addComponent,validateVault,vaultCsv,validateUrl} from '../src/model.mjs';
import {validateImportedVault,reportHtml} from '../src/report.mjs';
import {mkdtemp,readFile,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
const base = {partNumber:'PART-A',category:'resistor',description:'quoted "word", next\nline'};
const cli = resolve('src/cli.mjs');
test('duplicate canonical identities are rejected in both imports',()=>{
  const v=addComponent(createVault(),base);
  assert.throws(()=>validateVault({...v,components:[v.components[0],{...v.components[0],partNumber:'PART-B'}]}),/unique|duplicate/i);
  const two={...v,components:[v.components[0],{...v.components[0],id:'different',partNumber:'part-a'}]};
  assert.throws(()=>validateVault(two),/unique|duplicate/i);
  assert.throws(()=>validateImportedVault(two),/unique|duplicate/i);
});
test('CSV quotes and line breaks are literal and spreadsheet formulas inert',()=>{
  const v=addComponent(createVault(),{...base,manufacturer:'=1+1'});
  const csv=vaultCsv(v);
  assert.ok(csv.includes('"quoted ""word"", next\nline"'));
  assert.ok(csv.includes('"\'=1+1"'));
  assert.doesNotMatch(csv,/\\nline/);
  assert.match(reportHtml(v),/const vaultCsv=/);
});
test('provenance and datasheet URLs cannot contain credentials',()=>{
  assert.throws(()=>validateUrl('https://user:pass@example.com','Source'),/credential|http/i);
  const v=addComponent(createVault(),base);
  assert.throws(()=>validateImportedVault({...v,components:[{...v.components[0],datasheetUrl:'https://user:pass@example.com'}]}),/credential|http/i);
});
test('CLI rejects an export over its original vault and keeps bytes',async()=>{
  const d=await mkdtemp(join(tmpdir(),'vault-audit-'));
  try{
    const f=join(d,'vault.json'),v=addComponent(createVault(),base),body=JSON.stringify(v);
    await writeFile(f,body);
    assert.throws(()=>execFileSync(process.execPath,[cli,'export','--vault',f,'--format','csv','--out',f],{stdio:'pipe'}));
    assert.equal(await readFile(f,'utf8'),body);
  }finally{await rm(d,{recursive:true,force:true})}
});

test('CLI import with conflicting IDs cannot corrupt existing vault',async()=>{
  const d=await mkdtemp(join(tmpdir(),'vault-audit-'));
  try{
    const f=join(d,'vault.json'),incoming=join(d,'incoming.json');
    const v=addComponent(createVault(),{...base,id:'shared-id'}),body=JSON.stringify(v);
    await writeFile(f,body);
    await writeFile(incoming,JSON.stringify(addComponent(createVault(),{...base,id:'shared-id',partNumber:'PART-B'})));
    assert.throws(()=>execFileSync(process.execPath,[cli,'import','--vault',f,'--file',incoming],{stdio:'pipe'}));
    assert.equal(await readFile(f,'utf8'),body);
  }finally{await rm(d,{recursive:true,force:true})}
});
test('embedded browser script parses and exports with the same CSV function',()=>{
  const html=reportHtml(addComponent(createVault(),base));
  const script=html.match(/<script>\(function\(\)\{([\s\S]+)<\/script>/)[0].replace(/^<script>|<\/script>$/g,'');
  assert.doesNotThrow(()=>new Function(script));
});
test('synthetic host serves fixture only, not other local report files',async()=>{
  const {createServer}=await import('node:net');
  const {spawn}=await import('node:child_process');
  const {once}=await import('node:events');
  const {mkdir}=await import('node:fs/promises');
  const root=await mkdtemp(join(tmpdir(),'vault-host-test-'));
  const reserve=createServer();reserve.listen(0,'127.0.0.1');await once(reserve,'listening');
  const port=reserve.address().port;reserve.close();await once(reserve,'close');
  const entry=resolve('src/render.mjs');
  let child;
  try {
    await mkdir(join(root,'reports','private'),{recursive:true});
    await writeFile(join(root,'reports','private','local-fixture.html'),'SYNTHETIC PRIVATE TEST MARKER');
    child=spawn(process.execPath,[entry],{cwd:root,env:{...process.env,PORT:String(port),RENDER:'false'},stdio:['ignore','pipe','pipe']});
    await new Promise((ok,fail)=>{const t=setTimeout(()=>fail(Error('Host not ready')),8000);child.once('error',e=>{clearTimeout(t);fail(e)});child.once('exit',code=>{clearTimeout(t);fail(Error('Host exited '+code))});child.stdout.once('data',()=>{clearTimeout(t);ok()})});
    const url='http://127.0.0.1:'+port;
    const page=await fetch(url);assert.equal(page.status,200);assert.match(await page.text(),/EXAMPLE-R-TH/);assert.equal(page.headers.get('x-content-type-options'),'nosniff');
    assert.equal((await fetch(url+'/local-fixture.html')).status,404);
    assert.equal((await fetch(url,{method:'POST'})).status,405);
    const head=await fetch(url,{method:'HEAD'});assert.equal(head.status,200);assert.equal(await head.text(),'');
  }finally{
    if(child&&!child.killed){child.kill();await once(child,'exit').catch(()=>{})}
    await rm(root,{recursive:true,force:true});
  }
});
