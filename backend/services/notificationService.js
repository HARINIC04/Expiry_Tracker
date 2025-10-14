// backend/services/notificationService.js
const sgMail = require('@sendgrid/mail');
const User = require('../models/User');
const Product = require('../models/Product');

sgMail.setApiKey(process.env.SENDGRID_API_KEY);

const checkAndSendNotifications = async () => {
  console.log('Running daily notification check...');
  try {
    const users = await User.find({});
    console.log(`Found ${users.length} user(s) to check.`); // DEBUG LOG

    for (const user of users) {
      const products = await Product.find({ owner: user._id });
      let expiringProducts = [];

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      console.log(`\nChecking user: ${user.email} (Role: ${user.role}) with ${products.length} products.`); // DEBUG LOG

      products.forEach(product => {
        const expiryDate = new Date(product.expiry);
        const timeDiff = expiryDate.getTime() - today.getTime();
        const daysLeft = Math.ceil(timeDiff / (1000 * 3600 * 24));

        // DEBUG LOG to see calculation for each product
        console.log(`-- Product: ${product.name}, Expires in: ${daysLeft} days.`);

        let shouldNotify = false;
        if (user.role === 'shop' && daysLeft <= 60 && daysLeft > 0) {
          shouldNotify = true;
        }
        if (user.role === 'household' && daysLeft <= 7 && daysLeft > 0) {
          shouldNotify = true;
        }

        if (shouldNotify) {
          expiringProducts.push({ name: product.name, daysLeft });
          console.log(`-----> MARKED FOR NOTIFICATION!`); // DEBUG LOG
        }
      });

      if (expiringProducts.length > 0) {
        const productListHTML = expiringProducts.map(p => `<li><b>${p.name}</b> - expires in ${p.daysLeft} day(s)</li>`).join('');
        const msg = {
          to: user.email,
          from: process.env.SENDGRID_VERIFIED_EMAIL,
          subject: 'Your Expiry Tracker Alert!',
          html: `<p>Hello ${user.name},</p><p>This is a friendly reminder that the following items are expiring soon:</p><ul>${productListHTML}</ul><p>Please check your inventory.</p>`,
        };
        await sgMail.send(msg);
        console.log(`✅ Notification email sent to ${user.email}`);
      } else {
        console.log(`No expiring products found for this user.`); // DEBUG LOG
      }
    }
  } catch (error) {
    console.error('Error sending notification emails:', error);
  }
};

module.exports = { checkAndSendNotifications };
