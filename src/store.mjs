/*
 * ============================================================
 * FILE: store.mjs
 * PURPOSE: Loads, validates, and persists Electronics Component Vault records in local JSON or SQLite storage.
 * ============================================================
 */

import { mkdir,readFile,writeFile } from "node:fs/promises";
import { dirname,resolve } from "node:path";
import { validateVault } from "./model.mjs";
export async function loadVault(file){return validateVault(JSON.parse(await readFile(resolve(file),"utf8")));}
export async function saveVault(file,vault){const target=resolve(file);await mkdir(dirname(target),{recursive:true});await writeFile(target,`${JSON.stringify(vault,null,2)}\n`);return target;}
