import cron from 'node-cron';
import { UserModel } from '../modules/users/user.model.js';

export function startCronJobs(): void {
  // Run at midnight on the 1st of every month: '0 0 1 * *'
  cron.schedule('0 0 1 * *', async () => {
    console.log('⏰ Running monthly invoice & download counter reset cron job...');
    try {
      const result = await UserModel.updateMany(
        {},
        {
          $set: {
            monthlyInvoiceCount: 0,
            monthlyDownloadCount: 0,
            currentPeriodStart: new Date()
          }
        }
      );
      console.log(`✅ Reset monthly counts for ${result.modifiedCount} users.`);
    } catch (error) {
      console.error('❌ Failed to run monthly counter reset cron job:', error);
    }
  });
  console.log('⏰ node-cron background jobs scheduled.');
}
