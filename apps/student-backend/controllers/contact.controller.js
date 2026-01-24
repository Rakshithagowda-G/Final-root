import ContactRequest from '../models/contactRequest.model.js';

/**
 * Handle public contact form submission
 */
export const submitContactForm = async (req, res) => {
    try {
        const { firstName, lastName, email, phone, message } = req.body;

        // Basic validation
        if (!firstName || !lastName || !email || !phone || !message) {
            return res.status(400).json({
                success: false,
                message: 'All fields are required'
            });
        }

        const newRequest = new ContactRequest({
            firstName,
            lastName,
            email,
            phone,
            message,
            status: 'new'
        });

        await newRequest.save();

        res.status(201).json({
            success: true,
            message: 'Your request has been submitted. Our team will contact you soon.'
        });
    } catch (error) {
        console.error('Error submitting contact form:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to submit contact form'
        });
    }
};

/**
 * Fetch all contact requests for admin
 */
export const getContactRequests = async (req, res) => {
    try {
        const { status } = req.query;
        const query = {};

        if (status) {
            query.status = status;
        }

        const requests = await ContactRequest.find(query)
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            data: requests
        });
    } catch (error) {
        console.error('Error fetching contact requests:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch contact requests'
        });
    }
};

/**
 * Update contact request status
 */
export const updateContactStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!status || !['new', 'contacted', 'in-progress', 'closed'].includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid status provided'
            });
        }

        const updatedRequest = await ContactRequest.findByIdAndUpdate(
            id,
            { status },
            { new: true }
        );

        if (!updatedRequest) {
            return res.status(404).json({
                success: false,
                message: 'Contact request not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Status updated successfully',
            data: updatedRequest
        });
    } catch (error) {
        console.error('Error updating contact status:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update status'
        });
    }
};
