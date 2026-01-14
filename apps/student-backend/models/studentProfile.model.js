import mongoose from 'mongoose';

const studentProfileSchema = new mongoose.Schema(
    {
        studentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Student',
            required: [true, 'Student ID is required'],
            unique: true,
        },
        gender: {
            type: String,
            enum: {
                values: ['MALE', 'FEMALE', 'OTHER'],
                message: '{VALUE} is not a supported gender',
            },
            trim: true,
        },
        dateOfBirth: {
            type: Date,
        },
        profileImageUrl: {
            type: String,
            trim: true,
        },
        address: {
            country: {
                type: String,
                trim: true,
            },
            state: {
                type: String,
                trim: true,
            },
            city: {
                type: String,
                trim: true,
            },
            pincode: {
                type: String,
                trim: true,
            },
            fullAddress: {
                type: String,
                trim: true,
            },
        },
    },
    {
        timestamps: true,
        collection: 'student_profiles',
    }
);

// Create the model
const StudentProfile = mongoose.model('StudentProfile', studentProfileSchema);

export default StudentProfile;
