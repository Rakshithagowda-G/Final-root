import mongoose from 'mongoose';

const chatSchema = new mongoose.Schema(
    {
        participants: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        }],
        lastMessage: {
            type: String,
            default: ''
        },
        lastMessageAt: {
            type: Date,
            default: Date.now
        },
        deletedBy: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        }]
    },
    { timestamps: true }
);

// Ensure only 2 participants
chatSchema.pre('save', function (next) {
    if (this.participants.length !== 2) {
        return next(new Error('A chat must have exactly 2 participants.'));
    }
    next();
});

const Chat = mongoose.model('Chat', chatSchema);
export default Chat;
