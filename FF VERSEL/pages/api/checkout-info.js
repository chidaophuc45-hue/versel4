export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ message: 'Method not allowed' });
  const body = req.body || (await new Promise(r=>{ let d=''; req.on('data',c=>d+=c); req.on('end',()=>r(JSON.parse(d||'{}'))) }));
  // NOTE: This is a stub API. You must integrate with your real DB or payment provider.
  try {
    const fs = require('fs');
    const path = require('path');
    const logPath = path.join(process.cwd(), 'logs');
    if (!fs.existsSync(logPath)) fs.mkdirSync(logPath);
    fs.appendFileSync(path.join(logPath, 'checkout-info_requests.log'), JSON.stringify({time: new Date().toISOString(), body}) + '\n');
  } catch(e){ console.error(e) }

  if ('checkout-info' === 'login') {
    return res.status(200).json({ success: true, message: 'Login stub successful', token: 'FAKE_TOKEN_123' });
  }
  if ('checkout-info' === 'recarga' || 'checkout-info' === 'recarrega' || 'checkout-info' === 'recharge') {
    return res.status(200).json({ success: true, message: 'Recarga stub: pedido recebido', orderId: 'ORDER_' + Date.now() });
  }

  return res.status(200).json({ success: true, message: 'checkout-info API stub' });
};
