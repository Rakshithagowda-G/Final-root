import mongoose from 'mongoose';

const adminSchema = new mongoose.Schema(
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
        email: {
            type: String,
            required: true,
            trim: true,
        },
        phone: {
            type: String,
            trim: true,
        },
        profileImage: {
            type: String,
            trim: true,
        },
        isSuperAdmin: {
            type: Boolean,
            default: false,
        },
        isActive: {
            type: Boolean,
            default: true,
        },
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Admin'
        }
    },
    {
        timestamps: true,
        collection: 'admins',
    }
);

// Unique index on userId
adminSchema.index({ userId: 1 }, { unique: true });

const Admin = mongoose.model('Admin', adminSchema);

export default Admin;
