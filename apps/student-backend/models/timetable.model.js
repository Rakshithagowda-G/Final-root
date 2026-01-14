import mongoose from 'mongoose';

const timetableSchema = new mongoose.Schema({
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
    teacherId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Teacher',
        required: true
    },
    date: {
        type: String, // Format: YYYY-MM-DD
        required: true
    },
    startTime: {
        type: String, // Format: HH:mm
        required: true
    },
    endTime: {
        type: String, // Format: HH:mm
        required: true
    },
    mode: {
        type: String,
        enum: ['ONLINE', 'OFFLINE'],
        default: 'OFFLINE'
    },
    room: {
        type: String
    },
    status: {
        type: String,
        enum: ['SCHEDULED', 'CANCELLED'],
        default: 'SCHEDULED'
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, {
    timestamps: true,
    collection: 'timetables'
});

// Indexes for performance
timetableSchema.index({ classId: 1, date: 1 });
timetableSchema.index({ teacherId: 1, date: 1 });

export default mongoose.model('Timetable', timetableSchema);
