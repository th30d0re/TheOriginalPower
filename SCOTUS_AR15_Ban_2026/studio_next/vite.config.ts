import {defineConfig} from 'vite';
import {fileURLToPath} from 'node:url';
import {notesApi} from './server/notesApi';
import {factcheckApi} from './server/factcheckApi';
import {leaningsData} from './server/leaningsData';
const kit='/Users/emmanuel/Dev/Tools/scriptCast/video/src/stage/kit';
export default defineConfig({plugins:[notesApi(),factcheckApi(),leaningsData()],resolve:{alias:{'@kit':kit},dedupe:['react','react-dom']},server:{host:'127.0.0.1',port:5198,strictPort:true,fs:{allow:[fileURLToPath(new URL('.',import.meta.url)),fileURLToPath(new URL('../stage-os/src',import.meta.url)),kit,'/Users/emmanuel/Dev/Tools/scriptCast/node_modules/@fontsource']},watch:{ignored:['**/project.json','**/session.json','**/exports/**']}}});
