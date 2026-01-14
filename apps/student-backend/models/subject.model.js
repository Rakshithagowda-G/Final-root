import mongoose from 'mongoose';

const subjectSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Subject name is required'],
            trim: true,
        },
        classId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Class',
            required: [true, 'Class ID is required'],
        },
    },
    {
        timestamps: true,
        collection: 'subjects',
    }
);

subjectSchema.index({ name: 1, classId: 1 }, { unique: true });

export default mongoose.model('Subject', subjectSchema);
