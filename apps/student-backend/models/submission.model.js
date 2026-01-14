import mongoose from 'mongoose';

const submissionSchema = new mongoose.Schema(
    {
        submissionId: {
            type: String,
            unique: true,
            sparse: true,
        },
        assignmentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Assignment',
            required: true,
            index: true,
        },
        studentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Student',
            required: true,
            index: true,
        },
        submissionDate: {
            type: Date,
            default: Date.now,
        },
        fileUrl: {
            type: String,
            trim: true,
        },
        status: {
            type: String,
            enum: ['Submitted', 'Approved', 'Declined', 'Graded', 'Late', 'Reviewed'],
            default: 'Submitted',
        },
        grade: {
            type: String, // e.g., 'A', 'B', '95/100'
        },
        feedback: {
            type: String,
        }
    },
    {
        timestamps: true,
        collection: 'assignment_submissions',
    }
);

const Submission = mongoose.model('Submission', submissionSchema);

export default Submission;
