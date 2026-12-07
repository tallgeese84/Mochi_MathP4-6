import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {prune,dedup,weld,quantize,textureCompress} from '@gltf-transform/functions';
import sharp from 'sharp';
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);
async function go(src,dst,opts){
 const doc=await io.read(src);const root=doc.getRoot();
 for(const m of root.listMaterials()){
  for(const e of m.listExtensions())m.setExtension(e.extensionName,null);
  if(opts.dropMR){const t=m.getMetallicRoughnessTexture();m.setMetallicRoughnessTexture(null);m.setMetallicFactor(0);m.setRoughnessFactor(opts.rough??.85);}
  if(opts.dropNormal)m.setNormalTexture(null);
  if(opts.rough!=null)m.setRoughnessFactor(opts.rough);m.setMetallicFactor(0);
 }
 for(const e of root.listExtensionsUsed())if(e.extensionName==='KHR_materials_unlit')e.dispose();
 await doc.transform(dedup(),prune(),weld(),
  textureCompress({encoder:sharp,targetFormat:'jpeg',resize:[opts.size,opts.size],quality:84,slots:/^baseColor/}),
  textureCompress({encoder:sharp,targetFormat:'jpeg',resize:[opts.normal||512,opts.normal||512],quality:88,slots:/^normal/}),
  quantize({quantizePosition:14,quantizeNormal:10,quantizeTexcoord:12}));
 await io.write(dst,doc);
 const fs=await import('fs');console.log(dst,fs.statSync(dst).size);
 for(const t of root.listTextures())console.log(' tex',t.getMimeType(),t.getSize(),t.getImage().byteLength);
}
const [cottage,tree,outDir='models']=process.argv.slice(2);
if(cottage)await go(cottage,outDir+'/cat-cottage.glb',{size:1024,rough:.95});
if(tree)await go(tree,outDir+'/cat-tree.glb',{size:1024,normal:512,dropMR:true,rough:.85});
