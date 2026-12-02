import cron from 'node-cron';
import { checkStockThresholdsAndNotify } from './stockManager.js';

let cronTask = null;

export function initCronJobs() {
  // Default: Run every 5 minutes (or custom from env)
  const schedule = process.env.INVENTORY_CRON_SCHEDULE || '*/5 * * * *';

  if (!cron.validate(schedule)) {
    console.error(`Invalid cron schedule pattern: "${schedule}". Defaulting to "*/5 * * * *"`);
  }

  cronTask = cron.schedule(schedule, async () => {
    console.log(`⏱️ [node-cron] Running scheduled inventory threshold audit (${new Date().toLocaleTimeString()})...`);
    try {
      const result = await checkStockThresholdsAndNotify();
      if (result.triggered) {
        console.log(`🔔 [node-cron] Threshold alert triggered! ${result.count} items below threshold.`);
      } else {
        console.log(`✅ [node-cron] Inventory audit OK. All items within safety thresholds.`);
      }
    } catch (err) {
      console.error('❌ [node-cron] Error during inventory scheduled job:', err);
    }
  });

  console.log(`⏰ Node-cron inventory monitor scheduled with expression: "${schedule}"`);
}

export function stopCronJobs() {
  if (cronTask) {
    cronTask.stop();
    console.log('⏹️ Node-cron jobs stopped.');
  }
}
