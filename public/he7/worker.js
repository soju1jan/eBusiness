// Each run has two short-lived workers. Only ciphertext bytes cross the port.
import init from './seal_throws.js';
const tick=()=>performance.now();
function fail(error){console.error('HE runtime',String(error));postMessage({type:'error'})}
onmessage=async({data:{role,ckks,port,values,wasm}})=>{
 try{
  const seal=await init(wasm?{locateFile:()=>wasm}:{});
  const degree=ckks?8192:4096,level=seal.SecLevelType.tc128;
  const parms=new seal.EncryptionParameters(ckks?seal.SchemeType.ckks:seal.SchemeType.bfv);
  parms.setPolyModulusDegree(degree);
  parms.setCoeffModulus(ckks?seal.CoeffModulus.Create(degree,Int32Array.from([60,40,40,60])):seal.CoeffModulus.BFVDefault(degree,level));
  if(!ckks)parms.setPlainModulus(seal.PlainModulus.Batching(degree,20));
  const ctx=new seal.SEALContext(parms,true,level);
  if(!ctx.parametersSet())throw Error('parameters');
  const pack=c=>new Uint8Array(c.saveToArray(seal.ComprModeType.none));
  const read=bytes=>{let c=new seal.Ciphertext();c.loadFromArray(ctx,bytes);return c};
  function sample(c){return {size:c.length,hex:Array.from(c.subarray(160,184),x=>x.toString(16).padStart(2,'0')).join('')}}
  if(role==='compute'){
   const ev=new seal.Evaluator(ctx);
   port.onmessage=({data})=>{
    try{
     const c=data.map(read),start=tick();
     let result;
     if(ckks){
      // Each SIMD slot holds a different document, each pair one feature.
      for(let i=0;i<c.length;i+=2){
       const product=new seal.Ciphertext();
       ev.multiply(c[i],c[i+1],product);
       if(result)ev.addInplace(result,product);else result=product;
      }
     }else{
      result=c[0];for(const item of c.slice(1))ev.addInplace(result,item);
     }
     const ms=tick()-start,bytes=pack(result);
     port.postMessage({bytes,ms},[bytes.buffer]);
    }catch(e){fail(e)}
   };return;
  }
  const t=tick(),kg=new seal.KeyGenerator(ctx);
  const enc=new seal.Encryptor(ctx,kg.createPublicKey()),dec=new seal.Decryptor(ctx,kg.secretKey());
  const codec=ckks?new seal.CKKSEncoder(ctx):new seal.BatchEncoder(ctx);
  const key=tick()-t;
  const start=tick();
  const payload=values.map(row=>{
   const p=new seal.Plaintext(),c=new seal.Ciphertext();
   if(ckks)codec.encode(new Float64Array(row),2**40,p);
   else codec.encode(BigInt64Array.from(row,BigInt),p);
   enc.encrypt(p,c);return pack(c)
  });
  const encrypt=tick()-start;
  postMessage({type:'encrypted',input:sample(payload[0]),second:sample(payload[1]),key,encrypt});
  port.onmessage=({data:{bytes,ms}})=>{
   try{
    const cipher=read(bytes),p=new seal.Plaintext(),s=tick();
    dec.decrypt(cipher,p);
    const out=ckks?Array.from(codec.decodeFloat64(p).slice(0,values[0].length)):[Number(codec.decodeBigInt64(p)[0])];
    postMessage({type:'result',output:sample(bytes),out,ms,decrypt:tick()-s});
   }catch(e){fail(e)}
  };
  port.postMessage(payload,payload.map(c=>c.buffer));
 }catch(e){fail(e)}
};
