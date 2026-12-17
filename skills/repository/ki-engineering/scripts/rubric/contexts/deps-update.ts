/**
 * The canonical `ki:deps:update` command. `bun update --latest --recursive` moves every package past
 * its range and knows nothing of `dependency_holds` under `[skills.ki-engineering]` in `.ki.toml`, so
 * it would carry a deliberately held package past its hold. The command here records each held
 * package's range in the root and every declared workspace `package.json`, runs that update, writes
 * the held ranges back and re-installs so the lockfile agrees. It is one `bun -e` program with no
 * single quote, so the same bytes serve every repository and need no file beside `package.json`.
 */
const PROGRAM = [
  'const fs=require("fs");',
  'const toml=fs.existsSync(".ki.toml")?Bun.TOML.parse(fs.readFileSync(".ki.toml","utf8")):{};',
  'const holds=((toml.skills||{})["ki-engineering"]||{}).dependency_holds||[];',
  'const held=holds.map(h=>String(h).split(" — ")[0].trim());',
  'const read=f=>JSON.parse(fs.readFileSync(f,"utf8"));',
  'const root=read("package.json");',
  'const patterns=Array.isArray(root.workspaces)?root.workspaces:(root.workspaces||{}).packages||[];',
  'const dirs=["."];',
  'for(const w of patterns){if(w.endsWith("/*")){const b=w.slice(0,-2);if(fs.existsSync(b))for(const n of fs.readdirSync(b))dirs.push(b+"/"+n)}else dirs.push(w)}',
  'const files=dirs.map(d=>d+"/package.json").filter(f=>fs.existsSync(f));',
  'const kinds=["dependencies","devDependencies","optionalDependencies","peerDependencies"];',
  'const kept=[];',
  'for(const f of files){const j=read(f);for(const k of kinds)for(const n of held)if(j[k]&&j[k][n])kept.push([f,k,n,j[k][n]])}',
  'const run=a=>Bun.spawnSync(a,{stdio:["inherit","inherit","inherit"]}).exitCode;',
  'const code=run(["bun","update","--latest","--recursive"]);',
  'if(code)process.exit(code);',
  'const touched=new Map();',
  'for(const[f,k,n,v]of kept){const j=touched.get(f)||read(f);if(j[k][n]!==v){j[k][n]=v;touched.set(f,j);console.log("held "+n+" at "+v+" in "+f)}}',
  'for(const[f,j]of touched)fs.writeFileSync(f,JSON.stringify(j,null,2)+"\\n");',
  'if(touched.size)process.exit(run(["bun","install"]))'
].join('')

/** The standard `ki:deps:update` command: every workspace package, past its ranges, except the held ones. */
export const DEPS_UPDATE_SCRIPT = `bun -e '${PROGRAM}'`

/** What the command did before it honoured holds; SCR-3 names it when it finds it. */
export const HOLD_BLIND_DEPS_UPDATE_SCRIPT = 'bun update --latest --recursive'
