import mongoose from 'mongoose';
const MONGO_URI = 'mongodb://127.0.0.1:27017/student_db';
const Student = mongoose.model('Student', new mongoose.Schema({ studentId: String, classId: mongoose.Schema.Types.ObjectId, name: String }));

async function run() {
    await mongoose.connect(MONGO_URI);
    const s = await Student.findOne({ studentId: 'STU001' }).lean();
    console.log("STUDENT_STU001:", s);
    process.exit(0);
}
run().catch(console.error);
