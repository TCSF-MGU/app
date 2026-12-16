'use strict';
// Node 20+ and bsdtar. Run in a directory containing the original 0.1.49
// catalog.json and USB zip. Generates a staging directory, never publishes.
const fs = require('node:fs'), crypto = require('node:crypto');
const {execFileSync} = require('node:child_process');
const assert = require('node:assert/strict');
const read = p => fs.readFileSync(p,'utf8');
const write = (p,v) => fs.writeFileSync(p,typeof v==='string'?v:JSON.stringify(v,null,2)+'\n');
const hash = p => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const tar = (...args) => execFileSync(process.env.BSDTAR || 'tar',args);
const old = '0.1.49', version = '0.1.50', app = 'bimmerhub_cid_bg', helper = 'bimmerhub-cid-bg';
const zip = 'TCsF-Turn-Video-v0.1.49-Beta-MGU-USB.zip';
assert.equal(hash(zip),'6a088ab718e58ff49ec081c06554edb75d120f2ce2044997d8b5890d8d646602');
assert.equal(hash('catalog.json'),'be0edf2b2d65dd6c2a56b78ff32aed2a1d9674b798e8aed45ff9bc40d1d065cb');
const out=fs.mkdtempSync('stage-'), usb=out+'/usb', dir=usb+'/mgu-repo/TC-CID-Background-Test/';
fs.mkdirSync(usb);
tar('-xf',zip,'-C',usb,'mgu-repo');
const online=JSON.parse(read('catalog.json')), local=JSON.parse(read(dir+'catalog.json'));
const row=(c,id)=>c.components.find(r=>r.id===id);
for(const r of local.components) {
  assert.equal(hash(dir+r.artifact.name),r.artifact.sha256);
  if(r.icon) assert.equal(hash(dir+r.icon),r.iconSha256);
}
for(const id of [app,helper]) {
  const a=row(local,id).artifact;
  assert.equal(a.sha256,row(online,id).artifact.sha256);
  tar('-xf',dir+a.name,'-C',out);
}
function patch(file,from,to) {
  const s=read(file);
  assert.equal(s.split(from).length,2,file+' must match once: '+from);
  write(file,s.replace(from,()=>to));
}
const original=out+'/original';
fs.mkdirSync(original);
for(const id of [app,helper]) tar('-xf',dir+row(local,id).artifact.name,'-C',original);
const js=out+'/package/javascript/', daemon=out+'/files/daemon.js';
for(const p of ['package.json','npm-shrinkwrap.json','javascript/kit/amn-spec.json','rhmiData/application.json']) {
  const file=out+'/package/'+p;
  const updated=read(file).replaceAll(old,version);
  JSON.parse(updated);
  write(file,updated);
}
// Keep READY unchanged for legacy clients. Only new clients request a version.
patch(daemon,'const n=/^G ', 'if("VERSION"===e&&E&&!l&&!f){L("VERSION 0.1.50");continue}const n=/^G ');
patch(daemon,'TC CID Helper 0.1.49','TC CID Helper 0.1.50');
const relay=js+'relay.js';
patch(relay,'const o=t.slice(0,n);if(t=t.slice(n+1),','const o=t.slice(0,n);t=t.slice(n+1);'+
  'if(o==="READY"&&!i&&!this.ready){i="VERSION";e.write("VERSION\\n");continue}'+
  'if(i==="VERSION"){'+
  'const match=/^VERSION (\\d+)\\.(\\d+)\\.(\\d+)$/.exec(o);'+
  'if(!match||!(+match[1]>0||+match[2]>1||(+match[2]===1&&+match[3]>=50))){'+
  'return r(/^ERROR [HRV][0-9]$/.test(o)&&o!=="ERROR H2"?o.slice(6):"H4")}'+
  'this.helperVersion=o.slice(8);i="";'+
  'if(this.fixed){s();continue}'+
  'const g=this.geom;i=g.radius?"ROK":"QOK";'+
  'e.write((g.radius?"R ":"Q ")+g.pct+" "+g.x+" "+g.y+(g.radius?" "+g.radius:"")+"\\n");continue}if(');
patch(relay,'"READY"!==o||i||this.ready)if(i&&o===i)', '"READY"===o)return r("H2");if(i&&o===i)');
patch(relay,'else{if(this.fixed){s();continue}const{pct:t,x:r,y:o,radius:n}=this.geom;i=n?"ROK":"QOK",e.write((n?"R ":"Q ")+t+" "+r+" "+o+(n?" "+n:"")+"\\n")}','');
patch(js+'pilot.js','!r.opened||!r.ready&&!r.fromTurn','!r.opened||!r.ready');
patch(js+'pilot.js','l(r,"renderer-ready")','l(r,"renderer-ready helper "+t.helperVersion)');
patch(js+'app.js','return tr("侧摄暂不可用",r)+" ["+code(t)+"]"',
  'return code(t)==="H4"?("en"===r?"Update Helper 0.1.50+ [H4]":"请更新 Helper 至 0.1.50+ [H4]"):tr("侧摄暂不可用",r)+" ["+code(t)+"]"');
for(const file of [daemon,relay,js+'pilot.js',js+'app.js'])execFileSync(process.execPath,['--check',file]);
const meta=JSON.parse(read(out+'/component.json'));
meta.version=version;
for(const f of meta.files) {
  const sha=hash(out+'/files/'+f.path);
  if(f.path==='daemon.js') f.sha256=sha;
  else assert.equal(f.sha256,sha);
}
write(out+'/component.json',meta);
for(const id of [helper,app]){
  const name=id+'@'+version+'.tgz', file=out+'/'+name;
  const paths=id===app?['package']:['component.json',...meta.files.map(f=>'files/'+f.path),...meta.units.map(u=>'units/'+u.name)];
  tar('--format','ustar','-czf',file,'-C',out,...paths);
  // Match the original 0755 directories and 0644 files on Windows too.
  const z=require('node:zlib'), buf=z.gunzipSync(fs.readFileSync(file));
  for(let pos=0;buf[pos];){
    const h=buf.subarray(pos,pos+512);
    const len=parseInt(h.toString('ascii',124,136),8);
    assert.ok(Number.isSafeInteger(len)&&len>=0);
    assert.ok([48,53].includes(h[156]));
    h.write(h[156]===53?'0000755':'0000644',100);
    h[107]=0;
    h.fill(32,148,156);
    h.write(h.reduce((a,b)=>a+b,0).toString(8).padStart(6,'0'),148);
    h[154]=0;
    pos+=512+Math.ceil(len/512)*512;
  }
  fs.writeFileSync(file,z.gzipSync(buf));
  fs.renameSync(dir+row(local,id).artifact.name,out+'/'+id+'@'+old+'.tgz');
  fs.copyFileSync(file,dir+name);
  for(const c of [local,online]){
    const r=row(c,id);
    r.version=version;
    r.description=id===helper?'支持运行版本检查。更新后如提示等待重启，请停车后重启主机。':'需要原厂 360°。H4 请核对 Helper 0.1.50+ 及待重启状态。';
    if(id===app)r.requires[helper]=version;
    r.artifact={name,url:r.artifact.url.replace(old,version),size:fs.statSync(file).size,sha256:hash(file)};
    assert.ok(r.artifact.url.endsWith(name));
  }
}
write(dir+'catalog.json',local);
write(out+'/catalog.json',online);
write(usb+'/README.txt','TCsF 0.1.50 Beta | 仅限 ID7 原厂 360° 停车测试。\r\n将 mgu-repo 放至 U 盘根目录。使用 MGU Store 原安装来源，确认 mgu-deploy 至少为 0.7.0。先更新 TC CID Background Helper，再更新主程序，均为 0.1.50。来源冲突请勿强制覆盖。\r\nH4 表示后台未通过版本检查。核对已安装版本，如有待重启提示请停车重启主机。若仍报错，请保留版本及错误截图。C2 请停止测试。\r\n');
tar('--format','zip','-cf',out+'/TCsF-Turn-Video-v0.1.50-Beta-MGU-USB.zip','-C',usb,'mgu-repo','README.txt');
const check=out+'/check';
fs.mkdirSync(check);
for(const id of [helper,app])tar('-xf',dir+row(local,id).artifact.name,'-C',check);
for(const f of meta.files)assert.equal(hash(check+'/files/'+f.path),f.sha256);
const vm=require('vm'),{EventEmitter}=require('events')
function load(dir,key) {
 const m={exports:{}}, mocks={events:{EventEmitter},fs:{constants:{}},net:{},'./mgu_render_client':{}}
 vm.runInNewContext(fs.readFileSync(dir+'/'+key+'.js','utf8'),{module:m,require:id=>mocks[id]||load(dir,id),setTimeout:()=>0,clearTimeout:()=>{}},{timeout:500})
 return m.exports
}
for(const bg of [49,50])for(const app of [49,50])for(const opt of [{},{pct:75,x:10,y:20,radius:8},{fixed:true}]){
 const {Relay}=load((app===49?original:check)+'/package/javascript','relay')
 const {serve}=load((bg===49?original:check)+'/files','daemon')
 const log=[],a=new EventEmitter(),b=new EventEmitter(),g=new EventEmitter(),queue=[]
 for(const [x,y]of [[a,b],[b,a]]){
 x.writable=true;x.write=s=>{log.push(s.trim());queue.push(()=>y.emit('data',s));return true}
 x.end=x.destroy=()=>{}
 }
 g.place=o=>log.push('place:'+o.x+','+o.w);g.close=g.show=g.connect=()=>{}
 const r=new Relay(()=>a,opt)
 r.on('ready',()=>log.push('OK'));r.on('renderer-error',()=>log.push(r.fault||'FAIL'))
 r.connect();serve(()=>g)(b);g.emit('ready',{w:1920,h:720},{video:true,modes:['layer']})
 while(queue.length)queue.shift()()
 assert.equal(log.at(-1),app===50&&bg===49?'H4':'OK',log.join(' -> '))
 if(app===50&&bg===50)assert.equal(r.helperVersion,version)
}

console.log(out);
