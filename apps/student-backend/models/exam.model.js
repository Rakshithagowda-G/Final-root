import mongoose from 'mongoose';

const examSchema = new mongoose.Schema(
    {
        examId: {
            type: String,
            unique: true,
            sparse: true,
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
        unitTestName: {
            type: String, // e.g., "Unit Test 1", "Midterm Exam"
            trim: true,
            index: true
        },
        unitTestOrder: {
            type: Number, // 1, 2, 3... used for sorting
            default: 1
        },
        startTime: {
            type: Date,
            required: true,
        },
        endTime: {
            type: Date,
            required: true,
        },
        totalMarks: {
            type: Number,
            required: true,
        },
        classId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Class',
            required: true,
            index: true,
        },
        subjectId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Subject',
            required: true,
            index: true,
        },
        teacherId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Teacher',
            index: true,
        },
        questionPaperUrl: {
            type: String,
            trim: true,
        },
        status: {
            type: String,
            enum: ['QUESTION_PENDING', 'QUESTION_UPLOADED', 'SCHEDULED', 'COMPLETED', 'Results Published'],
            default: 'QUESTION_PENDING',
        }
    },
    {
        timestamps: true,
        collection: 'exams',
    }
);

examSchema.index({ classId: 1, subjectId: 1 });

const Exam = mongoose.model('Exam', examSchema);

export default Exam;
