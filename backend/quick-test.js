const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

async function quickTest() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/gestion-ressources');
    console.log('✅ Connected to MongoDB');
    
    const User = require('./models/User');
    
    const adminExists = await User.findOne({ email: 'admin@univ.dz' });
    console.log('Admin exists:', docker ps | grep mongoadminExists);
    
      const hashedPassword = await bcrypt.hash('admin123', 12);
      const admin = await User.create({
        nom: 'Admin',
        prenom: 'Système',
        email: 'admin@univ.dz',
        motDePasse: hashedPassword,
        role: 'admin'
      });
      console.log('✅ Admin user created:', admin.email);
    }
    
    const userCount = await User.countDocuments();
    console.log('Total users:', userCount);
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await mongoose.connection.close();
    process.exit(0);
  }
}

quickTest();
