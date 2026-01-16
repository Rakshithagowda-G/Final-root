import mongoose from 'mongoose';

const meetingSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true
        },
        description: {
            type: String,
            trim: true
        },
        meetingLink: {
            type: String,
            required: true,
            trim: true
        },
        meetingType: {
            type: String,
            enum: ["google_meet", "zoom", "other"],
            default: "google_meet"
        },
        classIds: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Class',
            required: true
        }],
        subjectIds: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Subject'
        }],
        teacherId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Teacher', // Or User depending on auth, but typically resolves to ID
            required: true
        },
        targetAudience: {
            students: {
                type: Boolean,
                default: true
            },
            parents: {
                type: Boolean,
                default: false
            }
        },
        startTime: {
            type: Date,
            required: true
        },
        endTime: {
            type: Date,
            required: true
        },
        durationMinutes: {
            type: Number
        },
        // Status can be stored or computed, but prompt says "enum: ['scheduled', 'live', 'completed']"
        // We will store it for query speed, but technically it depends on time.
        // Prompt says "Automatically compute meeting status... This logic must run: On GET requests".
        // So we might not persist it if it purely depends on time, OR we update it periodically.
        // However, standard defined it as a schema field. I will include it but `toJSON` will override/compute it.
        status: {
            type: String,
            enum: ["scheduled", "live", "completed"],
            default: "scheduled"
        }
    },
    {
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true }
    }
);

// Virtual for computed status
meetingSchema.virtual('computedStatus').get(function () {
    const now = new Date();
    if (now < this.startTime) return 'scheduled';
    if (now >= this.startTime && now <= this.endTime) return 'live';
    return 'completed';
});

// Pre-save to calculate duration if not provided
meetingSchema.pre('save', function (next) {
    if (this.startTime && this.endTime) {
        const diffMs = this.endTime - this.startTime;
        this.durationMinutes = Math.round(diffMs / 60000);
    }
    next();
});

const Meeting = mongoose.model('Meeting', meetingSchema);
export default Meeting;
