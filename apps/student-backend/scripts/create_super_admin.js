
import mongoose from 'mongoose';
import User from '../models/User.js';
import Admin from '../models/admin.model.js';
import dotenv from 'dotenv';

dotenv.config({ path: '../.env' });

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/student_db';

async function createSuperAdmin() {
    console.log('🚀 Script started...');
    try {
        console.log('Connecting to DB at:', MONGO_URI);
        await mongoose.connect(MONGO_URI);
        console.log('✅ Connected to DB');

        const email = 'superadmin@school.com';
        const password = 'superpassword123';
        const name = 'Super Admin';

        // Check if user exists
        let user = await User.findOne({ email });
        if (user) {
            console.log('User already exists. Updating/Ensuring Admin role...');
            user.role = 'ADMIN';
            // pass plain password to let hook hash it if we were updating, 
            // but we can't easily update password without triggering hook if not modified.
            // If we want to reset password:
            // user.passwordHash = password;
            // await user.save();
             // console.log('Password updated.');
        } else {
            console.log('Creating new Super Admin User...');
            user = await User.create({
                name,
                email,
                passwordHash: password, // plain text, hook will hash
                role: 'ADMIN',
                isActive: true
            });
        }

        // Check/Create Admin Profile
        let admin = await Admin.findOne({ userId: user._id });
        if (admin) {
            console.log('Admin profile exists. Ensuring isSuperAdmin=true...');
            admin.isSuperAdmin = true;
            await admin.save();
        } else {
            console.log('Creating Admin Profile...');
            admin = await Admin.create({
                userId: user._id,
                name,
                email,
                isSuperAdmin: true,
                isActive: true
            });
        }

        console.log('Super Admin Setup Complete.');
        console.log(`Email: ${email}`);
        console.log(`Password: ${password}`);

        process.exit(0);

    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

createSuperAdmin();
