// The chosen pop into the game: node pack.js N: takes/N-*.wav and takes/creak-*.wav as text in assets/pop-sound.js (or: node pack.js N <file>).
const fs=require('fs'),path=require('path'),[id='N',out=path.join(__dirname,'../../../assets/pop-sound.js')]=process.argv.slice(2),D=path.join(__dirname,'takes');
const of=k=>fs.readdirSync(D).filter(f=>f.startsWith(k+'-')).sort().map(f=>"'"+fs.readFileSync(path.join(D,f)).toString('base64')+"'").join(',\n');
fs.writeFileSync(out,`'use strict';\n// The pop of an enemy, ${id} of docs/concepts/pop-sounds (sounds an AI model made, cut into single takes; pack.js there writes this file), as text: a\n// page opened as a file may not fetch. src/pop-sound.js mixes it.\nconst POP_SOUND={id:'${id}',takes:[\n${of(id)}],creaks:[\n${of('creak')}]};\n`);
console.log(id,Math.round(fs.statSync(out).size/1024)+' KB');
