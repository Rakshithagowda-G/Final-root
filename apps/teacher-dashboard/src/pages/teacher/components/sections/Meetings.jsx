import React, { useState, useEffect } from 'react';
import { Video, Calendar, Clock, Users, Link as LinkIcon, AlertCircle, CheckCircle } from 'lucide-react';
import api from '../../../../lib/api';
import { toast } from 'sonner';

const MeetingTypeIcons = {
  google_meet: <Video className="w-5 h-5 text-green-500" />,
  zoom: <Video className="w-5 h-5 text-blue-500" />,
  other: <LinkIcon className="w-5 h-5 text-gray-500" />
};

export default function MeetingsPage() {
  const [loading, setLoading] = useState(false);
  const [meetings, setMeetings] = useState([]);
  const [classes, setClasses] = useState([]);

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    meetingLink: '',
    meetingType: 'google_meet',
    selectedMappings: [], // Array of { classId, subjectId, className, subjectName }
    targetAudience: {
      students: true,
      parents: false
    },
    date: '',
    time: '',
    durationMinutes: 60
  });

  const [formErrors, setFormErrors] = useState({});

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      setLoading(true);
      const [classesRes, meetingsRes] = await Promise.all([
        api.get('/teacher/classes'),
        api.get('/teacher/meetings')
      ]);

      if (classesRes.data.success) {
        setClasses(classesRes.data.data || []);
      }
      if (meetingsRes.data.success) {
        setMeetings(meetingsRes.data.meetings || []);
      }
    } catch (error) {
      console.error('Failed to load data:', error);
      toast.error('Failed to load meetings or classes');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (type === 'checkbox' && name.startsWith('audience_')) {
      const audienceKey = name.replace('audience_', '');
      setFormData(prev => ({
        ...prev,
        targetAudience: {
          ...prev.targetAudience,
          [audienceKey]: checked
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleMappingToggle = (mapping) => {
    setFormData(prev => {
      const current = prev.selectedMappings;
      const isSelected = current.some(m => m.classId === mapping.classId && m.subjectId === mapping.subjectId);

      if (isSelected) {
        return {
          ...prev,
          selectedMappings: current.filter(m => !(m.classId === mapping.classId && m.subjectId === mapping.subjectId))
        };
      } else {
        return { ...prev, selectedMappings: [...current, mapping] };
      }
    });
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.title.trim()) errors.title = "Title is required";
    if (!formData.meetingLink.trim()) errors.meetingLink = "Meeting link is required";
    if (formData.selectedMappings.length === 0) errors.selectedMappings = "Select at least one class/subject";
    if (!formData.date) errors.date = "Date is required";
    if (!formData.time) errors.time = "Time is required";

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      setLoading(true);
      // Combine date and time to ISO string
      const startDateTime = new Date(`${formData.date}T${formData.time}`);
      const endDateTime = new Date(startDateTime.getTime() + formData.durationMinutes * 60000);

      // Extract unique classIds and subjectIds
      const uniqueClassIds = [...new Set(formData.selectedMappings.map(m => m.classId))];
      const uniqueSubjectIds = [...new Set(formData.selectedMappings.map(m => m.subjectId).filter(Boolean))];

      const payload = {
        title: formData.title,
        description: formData.description,
        meetingLink: formData.meetingLink,
        meetingType: formData.meetingType,
        classIds: uniqueClassIds,
        subjectIds: uniqueSubjectIds,
        targetAudience: formData.targetAudience,
        startTime: startDateTime.toISOString(),
        endTime: endDateTime.toISOString(),
      };

      const res = await api.post('/teacher/meetings', payload);

      if (res.data.success) {
        toast.success("Meeting scheduled successfully");
        setMeetings(prev => [res.data.meeting, ...prev]);
        // Reset form
        setFormData(prev => ({
          ...prev,
          title: '',
          description: '',
          meetingLink: '',
          selectedMappings: [],
          date: '',
          time: ''
        }));
      }
    } catch (error) {
      console.error("Create Meeting Error:", error);
      toast.error(error.response?.data?.message || "Failed to schedule meeting");
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'live': return 'bg-red-100 text-red-700 animate-pulse';
      case 'completed': return 'bg-gray-100 text-gray-600';
      default: return 'bg-blue-100 text-blue-700';
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
          <Video className="text-blue-600" size={32} />
          Webinars & Meetings
        </h1>
        <p className="text-gray-600 mt-2">Schedule and manage online classes for your students.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* Create Meeting Form */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-6">
            <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
              <Calendar className="text-blue-600" size={20} />
              Schedule New Meeting
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Title */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all ${formErrors.title ? 'border-red-500' : 'border-gray-300'}`}
                  placeholder="e.g., Algebra Revision Class"
                />
                {formErrors.title && <p className="text-xs text-red-500 mt-1">{formErrors.title}</p>}
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  name="description"
                  rows="2"
                  value={formData.description}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="Topics to be covered..."
                />
              </div>

              {/* Link & Type */}
              <div className="grid grid-cols-1 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Meeting Link *</label>
                  <input
                    type="url"
                    name="meetingLink"
                    value={formData.meetingLink}
                    onChange={handleInputChange}
                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none ${formErrors.meetingLink ? 'border-red-500' : 'border-gray-300'}`}
                    placeholder="https://meet.google.com/..."
                  />
                  {formErrors.meetingLink && <p className="text-xs text-red-500 mt-1">{formErrors.meetingLink}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Platform</label>
                  <select
                    name="meetingType"
                    value={formData.meetingType}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  >
                    <option value="google_meet">Google Meet</option>
                    <option value="zoom">Zoom</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>

              {/* Date & Time */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Date *</label>
                  <input
                    type="date"
                    name="date"
                    value={formData.date}
                    onChange={handleInputChange}
                    className={`w-full px-4 py-2 border rounded-lg outline-none ${formErrors.date ? 'border-red-500' : 'border-gray-300'}`}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Time *</label>
                  <input
                    type="time"
                    name="time"
                    value={formData.time}
                    onChange={handleInputChange}
                    className={`w-full px-4 py-2 border rounded-lg outline-none ${formErrors.time ? 'border-red-500' : 'border-gray-300'}`}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Duration (Minutes)</label>
                <select
                  name="durationMinutes"
                  value={formData.durationMinutes}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none"
                >
                  <option value="30">30 mins</option>
                  <option value="45">45 mins</option>
                  <option value="60">60 mins</option>
                  <option value="90">90 mins</option>
                  <option value="120">120 mins</option>
                </select>
              </div>

              {/* Classes */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Select Classes *</label>
                <div className={`border rounded-lg p-3 max-h-40 overflow-y-auto ${formErrors.selectedMappings ? 'border-red-500' : 'border-gray-200'}`}>
                  {classes.length > 0 ? (
                    classes.map((cls, index) => {
                      const isChecked = formData.selectedMappings.some(m => m.classId === cls.classId && m.subjectId === cls.subjectId);
                      return (
                        <label key={`${cls.classId}-${cls.subjectId || index}`} className="flex items-center gap-2 mb-2 cursor-pointer hover:bg-gray-50 p-1 rounded">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => handleMappingToggle(cls)}
                            className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                          />
                          <span className="text-sm text-gray-700">{cls.className} <span className="text-gray-400 text-xs">({cls.subjectName})</span></span>
                        </label>
                      );
                    })
                  ) : (
                    <p className="text-xs text-gray-500">No classes found.</p>
                  )}
                </div>
                {formErrors.selectedMappings && <p className="text-xs text-red-500 mt-1">{formErrors.selectedMappings}</p>}
              </div>

              {/* Audience */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Target Audience</label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      name="audience_students"
                      checked={formData.targetAudience.students}
                      onChange={handleInputChange}
                      className="w-4 h-4 text-blue-600 rounded"
                    />
                    <span className="text-sm text-gray-700">Students</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      name="audience_parents"
                      checked={formData.targetAudience.parents}
                      onChange={handleInputChange}
                      className="w-4 h-4 text-blue-600 rounded"
                    />
                    <span className="text-sm text-gray-700">Parents</span>
                  </label>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-all disabled:opacity-50 mt-4"
              >
                {loading ? 'Scheduling...' : 'Schedule Meeting'}
              </button>
            </form>
          </div>
        </div>

        {/* Meetings List */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-800">Your Scheduled Meetings</h2>
            <span className="text-gray-500 text-sm">{meetings.length} meetings</span>
          </div>

          <div className="space-y-4">
            {meetings.length === 0 ? (
              <div className="bg-white rounded-xl shadow p-12 text-center text-gray-500">
                <Calendar size={48} className="mx-auto mb-4 opacity-50 text-blue-300" />
                <p className="text-lg">No meetings scheduled.</p>
                <p className="text-sm">Create your first webinar using the form.</p>
              </div>
            ) : (
              meetings.map((meeting) => (
                <div key={meeting._id || meeting.id} className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-all border-l-4 border-blue-500">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-lg font-bold text-gray-800 mb-1">{meeting.title}</h3>
                      <p className="text-gray-600 text-sm mb-4">{meeting.description || 'No description provided.'}</p>

                      <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                        <span className="flex items-center gap-1 bg-gray-50 px-2 py-1 rounded">
                          <Calendar size={14} />
                          {new Date(meeting.startTime).toLocaleDateString()}
                        </span>
                        <span className="flex items-center gap-1 bg-gray-50 px-2 py-1 rounded">
                          <Clock size={14} />
                          {new Date(meeting.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                        <span className="flex items-center gap-1 bg-gray-50 px-2 py-1 rounded">
                          Duration: {meeting.durationMinutes} min
                        </span>
                      </div>

                      <div className="mt-4 flex flex-wrap gap-2">
                        {meeting.targetAudience?.students && (
                          <span className="px-2 py-1 bg-purple-50 text-purple-700 text-xs rounded-full font-medium">Students</span>
                        )}
                        {meeting.targetAudience?.parents && (
                          <span className="px-2 py-1 bg-orange-50 text-orange-700 text-xs rounded-full font-medium">Parents</span>
                        )}
                        {meeting.classIds && meeting.classIds.length > 0 && (
                          <span className="px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded-full font-medium">
                            {meeting.classIds.length} Classes
                          </span>
                        )}
                        {meeting.subjectIds && meeting.subjectIds.length > 0 && (
                          <span className="px-2 py-1 bg-green-50 text-green-700 text-xs rounded-full font-medium">
                            {meeting.subjectIds.length} Subjects
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-3">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold uppercase ${getStatusColor(meeting.status)}`}>
                        {meeting.status}
                      </span>

                      <div className="flex items-center gap-1 text-gray-400 text-xs">
                        {MeetingTypeIcons[meeting.meetingType] || MeetingTypeIcons.other}
                        <span className="capitalize">{meeting.meetingType?.replace('_', ' ')}</span>
                      </div>

                      <a
                        href={meeting.meetingLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${meeting.status === 'completed'
                          ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                          : 'bg-blue-600 text-white hover:bg-blue-700'
                          }`}
                        onClick={e => meeting.status === 'completed' && e.preventDefault()}
                      >
                        {meeting.status === 'live' ? 'Join Now' : 'Join Link'}
                      </a>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
