import mongoose from 'mongoose';

const assignmentSchema = new mongoose.Schema(
    {
        assignmentId: {
            type: String,
            unique: true,
            sparse: true, // Allow for legacy IDs
        },
        teacherId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Teacher',
            required: true,
        },
        classId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Class',
            required: true,
        },
        subjectId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Subject',
            required: true,
        },
        title: {
            type: String,
            required: true,
            trim: true,
        },
        description: {
            type: String,
            trim: true,
        },
        dueDate: {
            type: Date,
            required: true,
        },
        fileUrl: {
            type: String,
            trim: true,
        },
        assignedDate: {
            type: Date,
            default: Date.now,
        },
        status: {
            type: String,
            enum: ['Active', 'Draft', 'Archived'],
            default: 'Active',
        }
    },
    {
        timestamps: true,
        collection: 'assignments',
    }
);

// Indexes for performance
assignmentSchema.index({ classId: 1, subjectId: 1 });
assignmentSchema.index({ teacherId: 1 });

const Assignment = mongoose.model('Assignment', assignmentSchema);

export default Assignment;
