"use client"
import { useEffect } from 'react';
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import AOS from 'aos';
import { Textarea } from "@/components/ui/textarea"
import { useState } from "react"
import { Check, Mail, MessageSquare } from "lucide-react"

export default function ContactSections02() {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    message: "",
  })
  const [acceptedPolicy, setAcceptedPolicy] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target

    const fieldMap: { [key: string]: string } = {
      'first-name': 'firstName',
      'last-name': 'lastName',
      'email': 'email',
      'phone': 'phone',
      'message': 'message'
    }

    const fieldName = fieldMap[id]
    if (fieldName) {
      setFormData(prev => ({
        ...prev,
        [fieldName]: value
      }))
    }
  }

  const isFormValid = () => {
    return (
      formData.firstName.trim() !== "" &&
      formData.lastName.trim() !== "" &&
      formData.email.trim() !== "" &&
      formData.phone.trim() !== "" &&
      formData.message.trim() !== "" &&
      acceptedPolicy
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!isFormValid() || isSubmitting) return

    setIsSubmitting(true)
    setError(null)

    try {
      const response = await fetch('http://localhost:3002/api/public/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      const data = await response.json()

      if (data.success) {
        setShowSuccess(true)
        setFormData({
          firstName: "",
          lastName: "",
          email: "",
          phone: "",
          message: "",
        })
        setAcceptedPolicy(false)
      } else {
        setError(data.message || 'Failed to submit form. Please try again.')
      }
    } catch (err) {
      console.error('Error submitting form:', err)
      setError('An error occurred. Please check your connection.')
    } finally {
      setIsSubmitting(false)
    }
  }

  useEffect(() => {
    AOS.init({
      duration: 1000,
      once: true,  // Global once setting
    });
  }, []);

  return (
    <>
      <section className="relative min-h-screen w-full bg-black overflow-hidden">
        {/* Background Effects */}
        <div className="absolute inset-0 bg-linear-to-br from-purple-500/5 via-transparent to-blue-500/5 pointer-events-none"></div>

        <div className="relative grid min-h-screen w-full grid-cols-1 lg:grid-cols-2">
          {/* Left Column - Form */}
          <div className="flex items-center justify-center px-6 py-16 sm:px-12 lg:px-16">
            <div className="w-full max-w-lg">
              {/* Header */}
              <div className="mb-12 space-y-4">
                <div
                  data-aos="fade-right"
                  data-aos-duration="800"
                  data-aos-offset="100"
                  data-aos-once="true"
                >
                  <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-500/10 border border-purple-500/20">
                    <Mail className="w-4 h-4 text-purple-400" />
                    <span className="text-sm font-medium text-purple-400">Get In Touch</span>
                  </span>
                </div>

                <h2
                  data-aos="fade-right"
                  data-aos-duration="1000"
                  data-aos-delay="100"
                  data-aos-once="true"
                  className="text-4xl sm:text-5xl md:text-6xl font-bold text-white tracking-tight leading-tight"
                >
                  Contact Us
                </h2>

                <p
                  data-aos="fade-right"
                  data-aos-duration="1000"
                  data-aos-delay="200"
                  data-aos-once="true"
                  className="text-lg text-gray-400 leading-relaxed"
                >
                  Have questions or want to say hello? We'd love to hear from you. Drop us a message and we'll respond as soon as possible.
                </p>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-6">
                <div
                  data-aos="fade-right"
                  data-aos-duration="800"
                  data-aos-delay="300"
                  data-aos-once="true"
                  className="grid grid-cols-1 sm:grid-cols-2 gap-4"
                >
                  <div className="space-y-2">
                    <Label htmlFor="first-name" className="text-gray-200 text-sm font-medium">
                      First Name <span className="text-red-400">*</span>
                    </Label>
                    <Input
                      id="first-name"
                      placeholder="John"
                      value={formData.firstName}
                      onChange={handleInputChange}
                      required
                      className="bg-zinc-900/50 border-zinc-800 text-white placeholder:text-gray-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 h-12 rounded-xl"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="last-name" className="text-gray-200 text-sm font-medium">
                      Last Name <span className="text-red-400">*</span>
                    </Label>
                    <Input
                      id="last-name"
                      placeholder="Doe"
                      value={formData.lastName}
                      onChange={handleInputChange}
                      required
                      className="bg-zinc-900/50 border-zinc-800 text-white placeholder:text-gray-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 h-12 rounded-xl"
                    />
                  </div>
                </div>

                <div
                  data-aos="fade-right"
                  data-aos-duration="800"
                  data-aos-delay="400"
                  data-aos-once="true"
                  className="space-y-2"
                >
                  <Label htmlFor="email" className="text-gray-200 text-sm font-medium">
                    Email Address <span className="text-red-400">*</span>
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="john@example.com"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                    className="bg-zinc-900/50 border-zinc-800 text-white placeholder:text-gray-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 h-12 rounded-xl"
                  />
                </div>

                <div
                  data-aos="fade-right"
                  data-aos-duration="800"
                  data-aos-delay="500"
                  data-aos-once="true"
                  className="space-y-2"
                >
                  <Label htmlFor="phone" className="text-gray-200 text-sm font-medium">
                    Phone Number <span className="text-red-400">*</span>
                  </Label>
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="+1 (555) 000-0000"
                    value={formData.phone}
                    onChange={handleInputChange}
                    required
                    className="bg-zinc-900/50 border-zinc-800 text-white placeholder:text-gray-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 h-12 rounded-xl"
                  />
                </div>

                <div
                  data-aos="fade-right"
                  data-aos-duration="800"
                  data-aos-delay="600"
                  data-aos-once="true"
                  className="space-y-2"
                >
                  <Label htmlFor="message" className="text-gray-200 text-sm font-medium">
                    Message <span className="text-red-400">*</span>
                  </Label>
                  <Textarea
                    id="message"
                    placeholder="Tell us about your project or inquiry..."
                    value={formData.message}
                    onChange={handleInputChange}
                    required
                    className="bg-zinc-900/50 border-zinc-800 text-white placeholder:text-gray-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 min-h-32 rounded-xl resize-none"
                  />
                </div>

                <div
                  data-aos="fade-right"
                  data-aos-duration="800"
                  data-aos-delay="700"
                  data-aos-once="true"
                  className="flex items-start gap-3"
                >
                  <Checkbox
                    id="privacy-policy"
                    checked={acceptedPolicy}
                    onCheckedChange={(checked) => setAcceptedPolicy(checked === true)}
                    className="mt-1 border-zinc-700 data-[state=checked]:bg-indigo-600 data-[state=checked]:border-indigo-600"
                  />
                  <Label
                    htmlFor="privacy-policy"
                    className="cursor-pointer text-sm font-normal text-gray-300 leading-relaxed"
                  >
                    I agree to the{" "}
                    <a href="#" className="text-indigo-400 hover:text-indigo-300 hover:underline font-medium">
                      Privacy Policy
                    </a>{" "}
                    and{" "}
                    <a href="#" className="text-indigo-400 hover:text-indigo-300 hover:underline font-medium">
                      Terms of Service
                    </a>
                    <span className="text-red-400"> *</span>
                  </Label>
                </div>

                <div
                  data-aos="zoom-in"
                  data-aos-duration="800"
                  data-aos-delay="800"
                  data-aos-once="true"
                >
                  <Button
                    type="submit"
                    disabled={!isFormValid() || isSubmitting}
                    className="w-full bg-linear-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold py-3.5 h-auto rounded-xl shadow-lg shadow-indigo-500/30 hover:shadow-indigo-500/50 hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:hover:shadow-none"
                  >
                    {isSubmitting ? "Sending..." : "Send Message"}
                  </Button>
                  {error && (
                    <p className="mt-4 text-center text-sm font-medium text-red-400 animate-in fade-in slide-in-from-top-1">
                      {error}
                    </p>
                  )}
                </div>

              </form>
            </div>
          </div>

          {/* Right Column - Image */}
          <div
            data-aos="fade-left"
            data-aos-duration="1200"
            data-aos-delay="300"

            className="relative hidden lg:block"
          >
            <div className="absolute inset-0 bg-linear-to-br from-indigo-500/10 to-purple-500/10"></div>
            <img
              src="https://images.unsplash.com/photo-1658246944389-9e9ac0a85dda?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1064"
              alt="Contact us"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-linear-to-t from-black/50 to-transparent"></div>
          </div>
        </div>
      </section>

      {/* Success Modal */}
      {showSuccess && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-10 max-w-md mx-4 shadow-2xl animate-in zoom-in duration-300">
            <div className="flex flex-col items-center text-center space-y-6">
              <div className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center border-2 border-emerald-500 animate-pulse">
                <Check className="w-10 h-10 text-emerald-500" strokeWidth={3} />
              </div>
              <div className="space-y-2">
                <h3 className="text-3xl font-bold text-white">Message Sent!</h3>
                <p className="text-lg text-gray-300 leading-relaxed">
                  Thank you for reaching out. We'll get back to you as soon as possible.
                </p>
              </div>
              <Button
                onClick={() => setShowSuccess(false)}
                className="mt-4 bg-indigo-600 hover:bg-indigo-500 text-white px-10 py-3 rounded-xl font-semibold shadow-lg shadow-indigo-500/30 hover:scale-105 transition-all"
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
