const mongoose = require('mongoose');
const User = require('./User');
require('dotenv').config();

const MONGO_URL = process.env.MONGO_URL || 'mongodb://127.0.0.1:27017/chargestore';
const email = 'shuukurulloyevmuhammad@gmail.com';
const newName = 'mrkan2';

mongoose.connect(MONGO_URL)
  .then(async () => {
    const user = await User.findOne({ email });
    if (!user) {
      console.error('Foydalanuvchi topilmadi:', email);
      process.exit(1);
    }
    user.name = newName;
    await user.save();
    console.log('Foydalanuvchi yangilandi:', user.email, '->', user.name);
    process.exit(0);
  })
  .catch(err => {
    console.error('Xato:', err);
    process.exit(1);
  });
