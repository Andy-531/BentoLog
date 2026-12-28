const $=id=>document.getElementById(id);
const form=$('price-form'), rows=$('rows'), search=$('search');
let mode=0, sequence=0;
const now=new Date();
$('date').value=new Date(now.getTime()-now.getTimezoneOffset()*60000).toISOString().slice(0,10);

async function api(url,options){
  const res=await fetch(url,options);
  const data=await res.json();
  if(!res.ok) throw new Error(data.error || '操作失敗');
  return data;
}
function dollar(n){return 'NT$ '+n.toLocaleString('zh-TW');}
function td(text){const e=document.createElement('td');e.textContent=text;return e;}
function render(data){
  rows.replaceChildren();
  $('count').textContent=data.length+' 筆';
  $('min').textContent=data.length?dollar(Math.min(...data.map(x=>x.price))):'—';
  $('max').textContent=data.length?dollar(Math.max(...data.map(x=>x.price))):'—';
  if(!data.length){
    const tr=document.createElement('tr'),cell=td('沒有符合條件的紀錄');
    cell.colSpan=4;cell.className='empty';tr.append(cell);rows.append(tr);
  }
  data.forEach(record=>{
    const tr=document.createElement('tr');
    tr.append(td(record.date),td(record.name),td(dollar(record.price)));
    const cell=document.createElement('td'),btn=document.createElement('button');
    btn.type='button';btn.className='delete';btn.textContent='刪除';
    btn.setAttribute('aria-label','刪除 '+record.date+' '+record.name);
    btn.addEventListener('click',async()=>{
      if(!confirm('確定刪除這筆價格紀錄嗎？'))return;
      try{await api('/api/prices/'+record.id,{method:'DELETE'});await load();}
      catch(err){$('list-message').textContent=err.message;}
    });
    cell.append(btn);tr.append(cell);rows.append(tr);
  });
}
async function load(){
  const request=++sequence;
  try{
    const data=await api('/api/prices?'+new URLSearchParams({q:search.value,demo:String(mode)}));
    if(request!==sequence)return;
    $('list-message').textContent='';render(data);
  }catch(err){if(request===sequence){$('list-message').textContent='無法讀取紀錄：'+err.message;render([]);}}
}
function setMode(value){
  mode=value;document.querySelectorAll('[data-demo]').forEach(btn=>{
    const active=Number(btn.dataset.demo)===mode;
    btn.classList.toggle('active',active);btn.setAttribute('aria-pressed',String(active));
  });load();
}
document.querySelectorAll('[data-demo]').forEach(btn=>btn.addEventListener('click',()=>setMode(Number(btn.dataset.demo))));
search.addEventListener('input',load);
$('clear').addEventListener('click',()=>{search.value='';load();});
form.addEventListener('submit',async e=>{
  e.preventDefault();
  const submit=form.querySelector('button[type=submit]');
  submit.disabled=true;$('form-message').textContent='';
  try{
    const record={date:$('date').value,name:$('name').value,price:Number($('price').value),demo:$('demo').checked};
    await api('/api/prices',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(record)});
    $('form-message').textContent='新增成功！已儲存至 SQLite。';
    $('price').value='';search.value='';setMode(record.demo?1:0);
  }catch(err){$('form-message').textContent='新增失敗：'+err.message;}
  finally{submit.disabled=false;}
});
load();
