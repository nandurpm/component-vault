import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { validateVault, vaultCsv } from './model.mjs';
import { reportHtml } from './report.mjs';

const port=Number(process.env.PORT||4080);
if(!Number.isInteger(port)||port<1||port>65535)throw new Error('PORT must be an integer from 1 to 65535.');
const host=process.env.RENDER==='true'?'0.0.0.0':'127.0.0.1';
const vault=validateVault(JSON.parse(await readFile(new URL('../fixtures/example-vault.json',import.meta.url),'utf8')));
const fullViewportCss='<style id="render-full-viewport">html,body{width:100%;min-height:100%;margin:0}body{min-height:100vh}main,.wrap,.app,.container{max-width:none;box-sizing:border-box}@media(max-width:640px){body{min-width:0;overflow-x:hidden}}</style>';
const html=reportHtml(vault,{generatedAt:vault.createdAt}).replace('</head>',fullViewportCss+'</head>');
const assets=new Map([
  ['/', ['text/html; charset=utf-8',html]],
  ['/component-vault-report.html',['text/html; charset=utf-8',html]],
  ['/component-vault.json',['application/json; charset=utf-8',JSON.stringify(vault,null,2)+'\n']],
  ['/component-vault.csv',['text/csv; charset=utf-8',vaultCsv(vault)+'\n']],
]);
createServer((req,res)=>{
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(405,{'Allow':'GET, HEAD'});res.end();return;}
  const pathname=new URL(req.url||'/','http://localhost').pathname;
  const asset=assets.get(pathname);
  if(!asset){res.writeHead(404);res.end('Report asset not found');return;}
  const [type,body]=asset;
  res.writeHead(200,{'Content-Type':type,'Content-Length':Buffer.byteLength(body),'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
  res.end(req.method==='HEAD'?undefined:body);
}).listen(port,host,()=>console.log(JSON.stringify({port,host,mode:'synthetic-demo-report-host'})));
