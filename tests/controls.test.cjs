const {readFileSync}=require('node:fs');
const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const html=readFileSync('backrooms_3d_v2.html','utf8');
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
