import mongoose from 'mongoose';

const examSubmissionSchema = new mongoose.Schema(
    {
        submissionId: {
            type: String,
            unique: true,
            sparse: true,
        },
        examId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Exam',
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
        answerSheetUrl: {
            type: String,
            trim: true,
        },
        marksObtained: {
            type: Number,
            default: 0,
        },
        remarks: {
            type: String,
            trim: true,
        },
        status: {
            type: String,
            enum: ['Submitted', 'Evaluated', 'Absent'],
            default: 'Submitted',
        },
        isFinalized: {
            type: Boolean,
            default: false,
        }
    },
    {
        timestamps: true,
        collection: 'exam_submissions',
    }
);

examSubmissionSchema.index({ examId: 1, studentId: 1 }, { unique: true });

const ExamSubmission = mongoose.model('ExamSubmission', examSubmissionSchema);

export default ExamSubmission;
