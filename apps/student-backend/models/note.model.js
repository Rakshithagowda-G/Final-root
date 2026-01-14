import mongoose from 'mongoose';

const noteSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, 'Note title is required'],
            trim: true,
        },
        description: {
            type: String,
            trim: true,
        },
        classId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Class',
            required: [true, 'Class is required'],
        },
        subjectId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Subject',
            required: [true, 'Subject is required'],
        },
        chapterName: {
            type: String,
            required: [true, 'Chapter name is required'],
            trim: true,
        },
        fileUrl: {
            type: String,
            required: [true, 'File URL is required'],
        },
        uploadedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Teacher',
            required: [true, 'Teacher is required'],
        },
    },
    {
        timestamps: true,
        collection: 'notes',
    }
);

// Indexes for faster queries
noteSchema.index({ classId: 1, subjectId: 1, chapterName: 1 });
noteSchema.index({ uploadedBy: 1 });

export default mongoose.model('Note', noteSchema);
