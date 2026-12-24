import {randomUUID} from 'node:crypto';
import {mkdir,readFile,writeFile,rename,rm} from 'node:fs/promises';
import {dirname,resolve} from 'node:path';
import {validateVault} from './model.mjs';
export async function loadVault(file){if(!file)throw new Error('Vault path is required.');return validateVault(JSON.parse(await readFile(resolve(file),'utf8')));}
export async function saveVault(file,vault){
  if(!file)throw new Error('Vault path is required.');
  const normalized=validateVault(vault),target=resolve(file),temp=target+'.'+randomUUID()+'.tmp';
  await mkdir(dirname(target),{recursive:true});
  try{await writeFile(temp,JSON.stringify(normalized,null,2)+'\n',{flag:'wx',mode:0o600});await rename(temp,target);}
  finally{await rm(temp,{force:true});}
  return target;
}
