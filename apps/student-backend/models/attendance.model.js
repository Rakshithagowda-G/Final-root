import mongoose from 'mongoose';

const attendanceSchema = new mongoose.Schema({
    studentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Student',
        required: true
    },
    teacherId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Teacher',
        required: true
    },
    classId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Class',
        required: true
    },
    subjectId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Subject',
        required: true
    },
    assignmentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Assignment',
        required: true
    },
    status: {
        type: String,
        enum: ['PRESENT', 'ABSENT'],
        required: true
    },
    attendanceDate: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true,
    collection: 'attendances'
});

// One record per student per assignment
attendanceSchema.index({ studentId: 1, assignmentId: 1 }, { unique: true });

export default mongoose.model('Attendance', attendanceSchema);
