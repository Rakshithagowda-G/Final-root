import mongoose from 'mongoose';

const announcementSchema = new mongoose.Schema({
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: { type: String, enum: ["Academic", "Event", "General"], default: "General" },
    issuedDate: { type: Date, default: Date.now },
    description: { type: String }, // For Admin detailed content
    issuedBy: {
        name: { type: String, required: true },
        role: { type: String, enum: ["ADMIN", "TEACHER"], required: true }
    },
    createdByRole: { type: String, enum: ["ADMIN", "TEACHER"] }, // Requested field name
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // Requesting user ID
    recipients: {
        type: [String],
        enum: ["ALL", "STUDENTS", "TEACHERS", "PARENTS"],
        default: ["ALL"]
    },
    target: {
        type: String,
        enum: ["SCHOOL", "ALL_STUDENTS", "CLASS"],
        default: "SCHOOL"
    },
    schoolType: {
        type: String,
        enum: ["PRIMARY", "MIDDLE", "UNIVERSITY", "ALL"]
    },
    targetGrade: {
        type: String
    },
    // Teacher-specific fields
    teacherId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Teacher',
        required: function () {
            return this.issuedBy?.role === 'TEACHER';
        }
    },
    classId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Class',
        required: function () {
            return this.issuedBy?.role === 'TEACHER';
        }
    },
    subjectId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Subject'
    },
    isPinned: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

// Index for efficient querying
announcementSchema.index({ classId: 1, issuedDate: -1 });
announcementSchema.index({ teacherId: 1, issuedDate: -1 });
announcementSchema.index({ isPinned: -1, issuedDate: -1 });

export default mongoose.model('Announcement', announcementSchema);
