import mongoose from 'mongoose';

const contactRequestSchema = new mongoose.Schema({
    firstName: {
        type: String,
        required: [true, 'First name is required'],
        trim: true
    },
    lastName: {
        type: String,
        required: [true, 'Last name is required'],
        trim: true
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        trim: true,
        lowercase: true
    },
    phone: {
        type: String,
        required: [true, 'Phone number is required'],
        trim: true
    },
    message: {
        type: String,
        required: [true, 'Message is required']
    },
    source: {
        type: String,
        default: 'Landing Page'
    },
    status: {
        type: String,
        enum: ['new', 'contacted', 'in-progress', 'closed'],
        default: 'new'
    }
}, {
    timestamps: true
});

// Index for performance
contactRequestSchema.index({ status: 1 });
contactRequestSchema.index({ createdAt: -1 });

const ContactRequest = mongoose.model('ContactRequest', contactRequestSchema);

export default ContactRequest;
