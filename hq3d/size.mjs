import fs from 'fs';
// Approximate model bounds from accessor min/max with node translation+scale (rotation ignored).
export function bounds(f){
  const b=fs.readFileSync(f);const len=b.readUInt32LE(12);const j=JSON.parse(b.slice(20,20+len).toString());
  const mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];
  const walk=(ni,T=[0,0,0],S=[1,1,1])=>{const n=j.nodes[ni];const t=n.translation||[0,0,0],s=n.scale||[1,1,1];
    const T2=[T[0]+t[0]*S[0],T[1]+t[1]*S[1],T[2]+t[2]*S[2]],S2=[S[0]*s[0],S[1]*s[1],S[2]*s[2]];
    if(n.mesh!==undefined)for(const p of j.meshes[n.mesh].primitives){const a=j.accessors[p.attributes.POSITION];for(let k=0;k<3;k++){mn[k]=Math.min(mn[k],T2[k]+a.min[k]*S2[k]);mx[k]=Math.max(mx[k],T2[k]+a.max[k]*S2[k]);}}
    (n.children||[]).forEach(c=>walk(c,T2,S2));};
  (j.scenes[0].nodes).forEach(n=>walk(n));
  return mn.map((v,k)=>+(mx[k]-v).toFixed(3)).concat(mn.map(v=>+v.toFixed(3)));
}
if (process.argv[2]) for (const f of process.argv.slice(2)) console.log(f.split('/').pop(), JSON.stringify(bounds(f)));
