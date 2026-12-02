import { ensureDBReady } from '../../backend/app.js';
import { checkStockThresholdsAndNotify } from '../../backend/utils/stockManager.js';

export default async (req) => {
  await ensureDBReady();
  const result = await checkStockThresholdsAndNotify();
  console.log('[Netlify Scheduled Audit]', JSON.stringify(result));
  return new Response(JSON.stringify({ ok: true, result }), {
    headers: { 'content-type': 'application/json' }
  });
};

export const config = {
  schedule: '*/15 * * * *'
};
