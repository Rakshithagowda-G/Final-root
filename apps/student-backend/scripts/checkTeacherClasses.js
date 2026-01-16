import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Teacher from './models/teacher.model.js';
import Class from './models/class.model.js';
import TeacherClassMap from './models/teacherClassMap.model.js';
import User from './models/User.js';

dotenv.config();

const mongoUrl = process.env.MONGODB_URI || 'mongodb://localhost:27017/student_db';

const checkData = async () => {
    try {
        await mongoose.connect(mongoUrl);
        console.log('Connected to MongoDB');

        console.log('\n--- Checking Teachers ---');
        const teachers = await Teacher.find({}).populate('userId');
        console.log(`Found ${teachers.length} teachers.`);
        teachers.forEach(t => {
            console.log(`Teacher: ${t.name}, ID: ${t._id}, UserID: ${t.userId?._id}, Email: ${t.userId?.email}`);
        });

        console.log('\n--- Checking Classes ---');
        const classes = await Class.find({});
        console.log(`Found ${classes.length} classes.`);
        classes.forEach(c => {
            console.log(`Class: ${c.name}, ID: ${c._id}`);
        });

        console.log('\n--- Checking TeacherClassMaps ---');
        const maps = await TeacherClassMap.find({}).populate('teacherId').populate('classId');
        console.log(`Found ${maps.length} mappings.`);
        maps.forEach(m => {
            console.log(`Map ${m._id}: Teacher ${m.teacherId?.name} (${m.teacherId?._id}) -> Class ${m.classId?.name} (${m.classId?._id})`);
        });

        // Specific check for the likely logged in user
        // Assuming test user might be the one from previous context or generic
        // If mappings exist, do they match the teacher logged in?

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await mongoose.disconnect();
    }
};

checkData();
