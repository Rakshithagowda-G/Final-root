import mongoose from 'mongoose';

const classSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Class name is required'],
            trim: true,
        },
        academicYear: {
            type: String,
            required: [true, 'Academic year is required'],
            trim: true,
        },
    },
    {
        timestamps: true,
        collection: 'classes',
    }
);

classSchema.index({ name: 1, academicYear: 1 }, { unique: true });

export default mongoose.model('Class', classSchema);
