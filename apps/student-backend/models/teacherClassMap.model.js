import mongoose from 'mongoose';

const teacherClassMapSchema = new mongoose.Schema(
    {
        teacherId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Teacher',
            required: [true, 'Teacher ID is required'],
        },
        classId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Class',
            required: [true, 'Class ID is required'],
        },
        subjectId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Subject',
            required: [true, 'Subject ID is required'],
        },
    },
    {
        timestamps: true,
        collection: 'teacherClassMaps',
    }
);

// Compound index to prevent duplicate assignments of the same teacher to the same class and subject
teacherClassMapSchema.index(
    { teacherId: 1, classId: 1, subjectId: 1 },
    { unique: true }
);

const TeacherClassMap = mongoose.model('TeacherClassMap', teacherClassMapSchema);

export default TeacherClassMap;
