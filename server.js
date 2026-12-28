const express = require('express');
const path = require('node:path');
const db = require('./database');
const app = express();
const port = Number(process.env.PORT || 3000);

app.use(express.json({limit:'32kb'}));
app.use(express.static(path.join(__dirname, 'public')));

// GET：從 SQLite 查詢價格，支援商品名稱關鍵字，以及測試資料篩選。
app.get('/api/prices', (req, res) => {
  const keyword = typeof req.query.q === 'string' ? req.query.q.trim() : '';
  const demo = req.query.demo === '1' ? 1 : 0;
  const records = db.prepare(`
    SELECT id,date,name,price,is_demo FROM prices
    WHERE instr(name, ?) > 0 AND is_demo = ?
    ORDER BY date DESC,id DESC
  `).all(keyword, demo);
  res.json(records);
});

// POST：驗證輸入，使用參數化 SQL 新增到資料庫。
app.post('/api/prices', (req, res) => {
  const {date, name, price, demo} = req.body || {};
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      Number.isNaN(Date.parse(date)) || new Date(date).toISOString().slice(0,10) !== date ||
      typeof name !== 'string' || !name.trim() || name.trim().length > 80 ||
      !Number.isInteger(price) || price < 1 || price > 100000 ||
      typeof demo !== 'boolean') {
    return res.status(400).json({error:'請輸入有效日期、商品名稱與 1–100000 元的整數價格。'});
  }
  const info = db.prepare('INSERT INTO prices(date,name,price,is_demo) VALUES (?,?,?,?)')
      .run(date,name.trim(),price,demo ? 1:0);
  res.status(201).json({id:Number(info.lastInsertRowid),date,name:name.trim(),price,is_demo:demo?1:0});
});

// DELETE：刪除輸入錯誤的紀錄。
app.delete('/api/prices/:id', (req,res) => {
  const id=Number(req.params.id);
  if (!Number.isSafeInteger(id) || id<1) return res.status(400).json({error:'紀錄編號錯誤。'});
  const info=db.prepare('DELETE FROM prices WHERE id=?').run(id);
  if (!info.changes) return res.status(404).json({error:'找不到該筆紀錄。'});
  res.json({ok:true});
});

app.use((err,req,res,next)=>{
  if (err.type==='entity.parse.failed') return res.status(400).json({error:'資料格式不正確。'});
  console.error(err);
  res.status(500).json({error:'伺服器發生錯誤，請稍後再試。'});
});
if (require.main === module) app.listen(port, '127.0.0.1', () => console.log('BentoLog 已啟動：http://localhost:'+port));
module.exports=app;
