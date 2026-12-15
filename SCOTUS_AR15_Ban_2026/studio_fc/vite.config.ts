import {defineConfig} from 'vite';
import {fileURLToPath} from 'node:url';
import {notesApi} from './server/notesApi';
const kit='/Users/emmanuel/Dev/Tools/scriptCast/video/src/stage/kit';
export default defineConfig({plugins:[notesApi()],resolve:{alias:{'@kit':kit},dedupe:['react','react-dom']},server:{host:'127.0.0.1',port:5197,strictPort:true,fs:{allow:[fileURLToPath(new URL('.',import.meta.url)),kit]},watch:{ignored:['**/project.json','**/session.json','**/exports/**']}}});
