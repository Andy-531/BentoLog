const {test, before, after}=require('node:test');
const assert=require('node:assert/strict');
process.env.DB_PATH=':memory:';
const app=require('./server');
let server,base;
before(async()=>{
  await new Promise(resolve=>{server=app.listen(0,'127.0.0.1',resolve)});
  base='http://127.0.0.1:'+server.address().port;
});
after(async()=>{await new Promise(resolve=>server.close(resolve));});
test('首頁可存取，真實初始資料與測試資料分開',async()=>{
  const page=await fetch(base);
  assert.equal(page.status,200);
  assert.match(await page.text(),/BentoLog/);
  const real=await (await fetch(base+'/api/prices')).json();
  assert.equal(real.length,1);
  assert.equal(real[0].price,100);
  const demos=await (await fetch(base+'/api/prices?demo=1')).json();
  assert.deepEqual(demos,[]);
});
test('新增、查詢、資料驗證、刪除',async()=>{
  const post=body=>fetch(base+'/api/prices',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  const data={date:'2026-12-28',name:'測試便當',price:110,demo:true};
  const added=await post(data);
  assert.equal(added.status,201);
  const record=await added.json();
  assert.equal(record.price,110);
  const matched=await (await fetch(base+'/api/prices?demo=1&q='+encodeURIComponent('測試'))).json();
  assert.equal(matched.length,1);
  assert.deepEqual(await (await fetch(base+'/api/prices?q='+encodeURIComponent('測試'))).json(),[]);
  assert.equal((await post({...data,date:'2026-02-31'})).status,400);
  assert.equal((await post({...data,price:-5})).status,400);
  assert.equal((await fetch(base+'/api/prices/'+record.id,{method:'DELETE'})).status,200);
  assert.deepEqual(await (await fetch(base+'/api/prices?demo=1')).json(),[]);
});
