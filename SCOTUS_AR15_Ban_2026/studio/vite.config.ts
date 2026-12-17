import {homedir} from 'node:os';
import {join} from 'node:path';
import {defineConfig} from 'vite';
import {fileURLToPath} from 'node:url';
import {notesApi} from './server/notesApi';
// scriptCast lives outside this repo. Set SCRIPTCAST_ROOT if it is not at ~/Dev/Tools/scriptCast.
const scriptCast=process.env.SCRIPTCAST_ROOT??join(homedir(),'Dev/Tools/scriptCast');
const kit=join(scriptCast,'video/src/stage/kit');
export default defineConfig({plugins:[notesApi()],resolve:{alias:{'@kit':kit},dedupe:['react','react-dom']},server:{host:'127.0.0.1',port:5178,strictPort:true,fs:{allow:[fileURLToPath(new URL('.',import.meta.url)),kit]},watch:{ignored:['**/project.json','**/session.json','**/exports/**']}}});
