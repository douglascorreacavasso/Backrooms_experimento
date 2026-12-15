const {readFileSync}=require('node:fs');
const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const html=readFileSync('programa/interface/backrooms_3d_v2.html','utf8');
const source=html.match(/<script>\s*([\s\S]*?)<\/script>/)[1];
new vm.Script(source); // syntax of the complete inline game
function makeContext(){
  const handlers={}, docHandlers={}, elements={};
  const element=id=>elements[id]||=( {style:{},addEventListener(){}} );
  const ctx=vm.createContext({window:{},navigator:{maxTouchPoints:0},canvas:element('canvas'),
    addEventListener:(n,fn)=>handlers[n]=fn,document:{hidden:false,pointerLockElement:null,
      getElementById:element,addEventListener:(n,fn)=>docHandlers[n]=fn},
    builds:0,spawns:0,levelChanges:[],performance:{now:()=>0},Math});
  vm.runInContext('function build(){builds++} function spawn(){spawns++} let level=1; function descend(d){levelChanges.push(d)}',ctx);
  vm.runInContext(source.split('/* ===== controles ===== */')[1].split('function blocked(')[0],ctx);
  vm.runInContext(source.match(/function movementInput\(keys,joy\)\{[\s\S]*?\n\}/)[0],ctx);
  vm.runInContext(source.match(/function resetLevel\(\)\{[^\n]+/)[0],ctx);
  return {ctx,handlers,docHandlers,run:s=>vm.runInContext(s,ctx)};
}
const event=(code,repeat=false)=>({code,repeat,preventDefault(){}});
test('aliases and diagonals do not increase maximum speed',()=>{
  const {run}=makeContext();
  assert.equal(run('movementInput({KeyW:true,ArrowUp:true},{x:0,y:0}).fwd'),1);
  assert.ok(Math.abs(run('Math.hypot(...Object.values(movementInput({KeyW:true,KeyD:true},{x:0,y:0})))')-1)<1e-12);
  assert.equal(run('movementInput({}, {x:.25,y:0}).str'),.25);
});
test('before start, keys do not mutate level; repeat does not descend',()=>{
  const {handlers,ctx,run}=makeContext();
  handlers.keydown(event('KeyP'));assert.equal(ctx.levelChanges.length,0);
  run('started=true');handlers.keydown(event('KeyP'));handlers.keydown(event('KeyP',true));
  assert.deepEqual(ctx.levelChanges,[1]);
});
test('blur and hidden tab clear held controls',()=>{
  const {handlers,docHandlers,run,ctx}=makeContext();
  run('started=true');handlers.keydown(event('KeyW'));run('joyVec={x:1,y:1}');handlers.blur();
  assert.equal(run('Object.keys(keys).length'),0);assert.equal(run('joyVec.x'),0);
  handlers.keydown(event('KeyD'));ctx.document.hidden=true;docHandlers.visibilitychange();
  assert.equal(run('Object.keys(keys).length'),0);
});
test('R regenerates even on first level',()=>{
  const {handlers,run,ctx}=makeContext();run('started=true');handlers.keydown(event('KeyR'));
  assert.equal(ctx.builds,1);assert.equal(ctx.spawns,1);
});

test('circle collision uses actual translated and rotated wall',()=>{
  const ctx=vm.createContext({Math,wallColliders:[],NX:26,NZ:21,CS:3.2});
  vm.runInContext(source.slice(source.indexOf('function circleHitsWall('),source.indexOf('function curZone(')),ctx);
  assert.equal(vm.runInContext('circleHitsWall(3,0,.34,{x:0,z:0,hx:5,hz:1,angle:0})',ctx),true);
  assert.equal(vm.runInContext('circleHitsWall(3,0,.34,{x:0,z:0,hx:5,hz:1,angle:Math.PI/2})',ctx),false);
  assert.equal(vm.runInContext('circleHitsWall(1.2,1.2,.34,{x:0,z:0,hx:1,hz:1,angle:0})',ctx),true);
  assert.equal(vm.runInContext('circleHitsWall(1.4,1.4,.34,{x:0,z:0,hx:1,hz:1,angle:0})',ctx),false);
  assert.equal(vm.runInContext('blocked(42,0)',ctx),true);
});
test('substeps block tunnelling and preserve wall sliding',()=>{
  const ctx=vm.createContext({Math,wallColliders:[],NX:26,NZ:21,CS:3.2});
  vm.runInContext(source.slice(source.indexOf('function circleHitsWall('),source.indexOf('function curZone(')),ctx);
  const p=vm.runInContext('wallColliders.push({x:0,z:0,hx:.1,hz:10,angle:0});let p={x:-2,z:0};slidePlayer(p,4,2,blocked);p',ctx);
  assert.ok(p.x<=-.44);assert.ok(Math.abs(p.z-2)<1e-9);
});
