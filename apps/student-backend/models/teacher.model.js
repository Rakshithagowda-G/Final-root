import mongoose from 'mongoose';

const teacherSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        name: {
            type: String,
            required: true,
            trim: true,
        },
        phone: {
            type: String,
            trim: true,
        },
        designation: {
            type: String,
            default: 'Teacher',
            trim: true,
        },
        qualification: {
            type: String,
            trim: true,
        },
        experienceYears: {
            type: Number,
        },
        gender: {
            type: String,
            enum: ['MALE', 'FEMALE', 'OTHER'],
        },
        address: {
            country: { type: String, trim: true },
            state: { type: String, trim: true },
            city: { type: String, trim: true },
        },
        isActive: {
            type: Boolean,
            default: true,
        },
    },
    {
        timestamps: true,
        collection: 'teachers',
    }
);

// Unique index on userId for faster lookups and ensuring one user per teacher
teacherSchema.index({ userId: 1 }, { unique: true });

const Teacher = mongoose.model('Teacher', teacherSchema);

export default Teacher;
