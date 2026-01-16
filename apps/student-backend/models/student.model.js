import mongoose from 'mongoose';

const studentSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        studentId: {
            type: String,
            required: true,
            unique: true,
            trim: true,
        },
        name: {
            type: String,
            required: true,
            trim: true,
        },
        fullName: {
            type: String,
            trim: true,
        },
        email: {
            type: String,
            trim: true,
        },
        schoolType: {
            type: String,
            enum: ['PRIMARY', 'MIDDLE', 'UNIVERSITY'],
            uppercase: true
        },
        class: {
            type: String,
            trim: true
        },
        classId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Class',
            required: true,
        },
        parentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Parent',
        },
        admissionDate: {
            type: Date,
            default: Date.now,
            required: true
        },
    },
    {
        timestamps: true,
        collection: 'students',
    }
);

// NON-UNIQUE helper indexes only
studentSchema.index({ userId: 1 });
studentSchema.index({ classId: 1 });

const Student = mongoose.model('Student', studentSchema);
export default Student;
