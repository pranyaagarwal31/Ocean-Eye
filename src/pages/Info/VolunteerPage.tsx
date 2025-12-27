import React, { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Card, CardContent } from '../../components/Card'
import { Button } from '../../components/Button'

interface VolunteerFormData {
  // 1. Personal Information
  fullName: string
  dob: string
  age?: string
  gender?: string
  phone: string
  email: string
  address: string

  // 2. Background Information
  education?: string
  skills: string[]
  experience?: string

  // 3. Availability
  availableDays: string[]
  availableFrom: string
  availableTo: string
  commitment: 'short' | 'long'

  // 4. Motivation & Interests
  motivation?: string

  // 5. Emergency Contact
  emergencyName: string
  emergencyPhone: string

  // 6. ID Proof / Background
  idType?: string
  idNumber?: string
  idFile?: File | null
  consent: boolean
}

const skillOptions = [
  'Teaching', 'First Aid', 'IT', 'Organizing', 'Communication', 'Logistics', 'Data Entry', 'Counseling'
]

const dayOptions = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

const idTypes = ['Aadhaar', 'PAN', 'Passport', 'Driver\'s License', 'Voter ID', 'Other']

const initialState: VolunteerFormData = {
  fullName: '',
  dob: '',
  age: '',
  gender: '',
  phone: '',
  email: '',
  address: '',
  education: '',
  skills: [],
  experience: '',
  availableDays: [],
  availableFrom: '',
  availableTo: '',
  commitment: 'short',
  motivation: '',
  emergencyName: '',
  emergencyPhone: '',
  idType: '',
  idNumber: '',
  idFile: null,
  consent: false,
}

const Label: React.FC<{ htmlFor?: string; children: React.ReactNode }> = ({ htmlFor, children }) => (
  <label htmlFor={htmlFor} className="block text-sm font-medium text-primary-navy mb-1">{children}</label>
)

const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = (props) => (
  <input {...props} className={`w-full px-3 py-2 rounded-md border border-white/40 bg-white/70 focus:outline-none focus:ring-2 focus:ring-primary-ocean/30 text-primary-navy ${props.className || ''}`} />
)

const TextArea: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement>> = (props) => (
  <textarea {...props} className={`w-full px-3 py-2 rounded-md border border-white/40 bg-white/70 focus:outline-none focus:ring-2 focus:ring-primary-ocean/30 text-primary-navy ${props.className || ''}`} />
)

const Section: React.FC<{ title: string; children: React.ReactNode; icon?: string }>= ({ title, children, icon }) => (
  <Card className="p-0">
    <div className="px-6 pt-5 pb-3 border-b border-white/30 bg-white/60 rounded-t-2xl">
      <h3 className="text-lg font-semibold text-primary-navy flex items-center gap-2">
        <span className="text-xl">{icon}</span>
        <span>{title}</span>
      </h3>
    </div>
    <CardContent className="p-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {children}
      </div>
    </CardContent>
  </Card>
)

const HelperText: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <p className="text-xs text-gray-600 mt-1">{children}</p>
)

const VolunteerPage: React.FC = () => {
  const [data, setData] = useState<VolunteerFormData>(initialState)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const computedAge = useMemo(() => {
    if (data.dob) {
      const birth = new Date(data.dob)
      const today = new Date()
      let age = today.getFullYear() - birth.getFullYear()
      const m = today.getMonth() - birth.getMonth()
      if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--
      return age
    }
    return undefined
  }, [data.dob])

  const updateField = (field: keyof VolunteerFormData, value: any) => {
    setData((prev) => ({ ...prev, [field]: value }))
  }

  const toggleArrayField = (field: keyof VolunteerFormData, value: string) => {
    setData((prev) => {
      const arr = new Set<string>(prev[field] as string[])
      if (arr.has(value)) arr.delete(value)
      else arr.add(value)
      return { ...prev, [field]: Array.from(arr) }
    })
  }

  const validate = (): boolean => {
    const e: Record<string, string> = {}
    if (!data.fullName.trim()) e.fullName = 'Full Name is required'

    const hasAgeInfo = (!!data.dob && data.dob.trim() !== '') || (!!data.age && data.age.trim() !== '')
    if (!hasAgeInfo) e.age = 'Provide Age or Date of Birth'

    if (!data.phone.trim()) e.phone = 'Phone is required'
    else if (!/^\+?[0-9\-\s]{7,15}$/.test(data.phone.trim())) e.phone = 'Enter a valid phone number'

    if (!data.email.trim()) e.email = 'Email is required'
    else if (!/^\S+@\S+\.\S+$/.test(data.email.trim())) e.email = 'Enter a valid email'

    if (!data.address.trim()) e.address = 'Address is required'

    if (!data.availableDays.length) e.availableDays = 'Select at least one available day'
    if (!data.availableFrom || !data.availableTo) e.availableTime = 'Provide available time range'

    if (!data.emergencyName.trim()) e.emergencyName = 'Emergency contact name is required'
    if (!data.emergencyPhone.trim()) e.emergencyPhone = 'Emergency contact phone is required'

    if (!data.consent) e.consent = 'Consent is required to proceed'

    setErrors(e)
    return Object.keys(e).length === 0
  }

  const onSubmit: React.FormEventHandler<HTMLFormElement> = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setSubmitting(true)
    try {
      // Simulate save. In a real app, POST this to your backend API.
      const payload = { ...data, computedAge }
      // eslint-disable-next-line no-console
      console.log('Volunteer submission', payload)
      await new Promise((res) => setTimeout(res, 800))
      setSubmitted(true)
      setData(initialState)
      setErrors({})
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error(err)
    } finally {
      setSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-primary-foam py-12">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <Card className="p-10 text-center">
            <div className="text-5xl mb-4">🎉</div>
            <h1 className="text-2xl font-bold text-primary-navy mb-2">Thank you for volunteering!</h1>
            <p className="text-gray-700 mb-6">We\'ve recorded your details. Our team or partner NGOs may contact you soon.</p>
            <div className="flex justify-center">
              <Button variant="primary" onClick={() => setSubmitted(false)}>Submit another response</Button>
            </div>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-primary-foam py-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-10"
        >
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">Become a Volunteer</h1>
          <p className="text-lg text-gray-100/90 max-w-3xl mx-auto">
            Fill in the details below to help us match you with volunteer opportunities.
          </p>
        </motion.div>

        <form onSubmit={onSubmit} className="space-y-6">
          {/* Personal Information */}
          <Section title="1. Personal Information" icon="🧑">
            <div>
              <Label htmlFor="fullName">Full Name</Label>
              <Input id="fullName" value={data.fullName} onChange={(e) => updateField('fullName', e.target.value)} placeholder="e.g., Priya Sharma" />
              {errors.fullName && <HelperText>{errors.fullName}</HelperText>}
            </div>
            <div>
              <Label htmlFor="gender">Gender</Label>
              <select id="gender" value={data.gender} onChange={(e) => updateField('gender', e.target.value)} className="w-full px-3 py-2 rounded-md border border-white/40 bg-white/70 focus:outline-none focus:ring-2 focus:ring-primary-ocean/30 text-primary-navy">
                <option value="">Select</option>
                <option value="female">Female</option>
                <option value="male">Male</option>
                <option value="other">Other</option>
                <option value="prefer_not">Prefer not to say</option>
              </select>
            </div>
            <div>
              <Label htmlFor="dob">Date of Birth</Label>
              <Input id="dob" type="date" value={data.dob} onChange={(e) => updateField('dob', e.target.value)} />
              {typeof computedAge !== 'undefined' && <HelperText>Approx. age: {computedAge}</HelperText>}
            </div>
            <div>
              <Label htmlFor="age">Age (if DOB not provided)</Label>
              <Input id="age" type="number" min={1} max={120} value={data.age} onChange={(e) => updateField('age', e.target.value)} placeholder="e.g., 28" />
              {errors.age && <HelperText>{errors.age}</HelperText>}
            </div>
            <div>
              <Label htmlFor="phone">Phone</Label>
              <Input id="phone" value={data.phone} onChange={(e) => updateField('phone', e.target.value)} placeholder="e.g., +91 98765 43210" />
              {errors.phone && <HelperText>{errors.phone}</HelperText>}
            </div>
            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" value={data.email} onChange={(e) => updateField('email', e.target.value)} placeholder="e.g., you@example.com" />
              {errors.email && <HelperText>{errors.email}</HelperText>}
            </div>
            <div className="md:col-span-2">
              <Label htmlFor="address">Address</Label>
              <TextArea id="address" rows={3} value={data.address} onChange={(e) => updateField('address', e.target.value)} placeholder="House/Street, City, State, PIN" />
              {errors.address && <HelperText>{errors.address}</HelperText>}
            </div>
          </Section>

          {/* Background Information */}
          <Section title="2. Background Information" icon="📚">
            <div>
              <Label htmlFor="education">Education / Qualifications</Label>
              <Input id="education" value={data.education} onChange={(e) => updateField('education', e.target.value)} placeholder="e.g., B.Sc. Nursing, CPR certified" />
            </div>
            <div className="md:col-span-2">
              <Label>Skills / Talents</Label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {skillOptions.map((skill) => (
                  <label key={skill} className="flex items-center gap-2 text-sm text-primary-navy bg-white/70 rounded-md px-3 py-2 border border-white/40">
                    <input
                      type="checkbox"
                      checked={data.skills.includes(skill)}
                      onChange={() => toggleArrayField('skills', skill)}
                    />
                    <span>{skill}</span>
                  </label>
                ))}
              </div>
            </div>
            <div className="md:col-span-2">
              <Label htmlFor="experience">Work experience (if relevant)</Label>
              <TextArea id="experience" rows={3} value={data.experience} onChange={(e) => updateField('experience', e.target.value)} placeholder="Briefly describe any relevant work or volunteering experience" />
            </div>
          </Section>

          {/* Availability */}
          <Section title="3. Availability" icon="⏱️">
            <div className="md:col-span-2">
              <Label>Days you can volunteer</Label>
              <div className="flex flex-wrap gap-2">
                {dayOptions.map((day) => (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleArrayField('availableDays', day)}
                    className={`px-3 py-2 rounded-full border text-sm ${data.availableDays.includes(day) ? 'bg-primary-navy text-white border-primary-navy' : 'bg-white/70 text-primary-navy border-white/40'}`}
                  >
                    {day}
                  </button>
                ))}
              </div>
              {errors.availableDays && <HelperText>{errors.availableDays}</HelperText>}
            </div>
            <div>
              <Label htmlFor="availableFrom">Available From</Label>
              <Input id="availableFrom" type="time" value={data.availableFrom} onChange={(e) => updateField('availableFrom', e.target.value)} />
            </div>
            <div>
              <Label htmlFor="availableTo">Available To</Label>
              <Input id="availableTo" type="time" value={data.availableTo} onChange={(e) => updateField('availableTo', e.target.value)} />
              {errors.availableTime && <HelperText>{errors.availableTime}</HelperText>}
            </div>
            <div className="md:col-span-2">
              <Label>Commitment</Label>
              <div className="flex gap-4">
                <label className="flex items-center gap-2">
                  <input type="radio" name="commitment" checked={data.commitment === 'short'} onChange={() => updateField('commitment', 'short')} />
                  <span>Short-term</span>
                </label>
                <label className="flex items-center gap-2">
                  <input type="radio" name="commitment" checked={data.commitment === 'long'} onChange={() => updateField('commitment', 'long')} />
                  <span>Long-term</span>
                </label>
              </div>
            </div>
          </Section>

          {/* Motivation & Interests */}
          <Section title="4. Motivation & Interests" icon="💡">
            <div className="md:col-span-2">
              <Label htmlFor="motivation">Why do you want to volunteer?</Label>
              <TextArea id="motivation" rows={4} value={data.motivation} onChange={(e) => updateField('motivation', e.target.value)} placeholder="Tell us about your motivation and areas of interest" />
            </div>
          </Section>

          {/* Emergency Contact */}
          <Section title="5. Emergency Contact" icon="🚑">
            <div>
              <Label htmlFor="emergencyName">Contact Name</Label>
              <Input id="emergencyName" value={data.emergencyName} onChange={(e) => updateField('emergencyName', e.target.value)} placeholder="e.g., Rohan Singh" />
              {errors.emergencyName && <HelperText>{errors.emergencyName}</HelperText>}
            </div>
            <div>
              <Label htmlFor="emergencyPhone">Contact Phone</Label>
              <Input id="emergencyPhone" value={data.emergencyPhone} onChange={(e) => updateField('emergencyPhone', e.target.value)} placeholder="e.g., +91 91234 56789" />
              {errors.emergencyPhone && <HelperText>{errors.emergencyPhone}</HelperText>}
            </div>
          </Section>

          {/* ID Proof / Background Check */}
          <Section title="6. ID Proof / Background Check" icon="🪪">
            <div>
              <Label htmlFor="idType">ID Type</Label>
              <select id="idType" value={data.idType} onChange={(e) => updateField('idType', e.target.value)} className="w-full px-3 py-2 rounded-md border border-white/40 bg-white/70 focus:outline-none focus:ring-2 focus:ring-primary-ocean/30 text-primary-navy">
                <option value="">Select</option>
                {idTypes.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <Label htmlFor="idNumber">ID Number</Label>
              <Input id="idNumber" value={data.idNumber} onChange={(e) => updateField('idNumber', e.target.value)} placeholder="Enter ID number" />
            </div>
            <div className="md:col-span-2">
              <Label htmlFor="idFile">Upload ID (image or PDF)</Label>
              <input id="idFile" type="file" accept="image/*,application/pdf" onChange={(e) => updateField('idFile', e.target.files && e.target.files[0] ? e.target.files[0] : null)} className="block w-full text-sm text-primary-navy" />
              <HelperText>Some organizations may require ID or police verification for safety reasons.</HelperText>
            </div>
            <div className="md:col-span-2">
              <label className="flex items-start gap-3 bg-white/70 rounded-md px-3 py-3 border border-white/40">
                <input type="checkbox" checked={data.consent} onChange={(e) => updateField('consent', e.target.checked)} className="mt-1" />
                <span className="text-sm text-primary-navy">I consent to my information being used to contact me about volunteer opportunities and, if required, for background verification.</span>
              </label>
              {errors.consent && <HelperText>{errors.consent}</HelperText>}
            </div>
          </Section>

          <div className="flex justify-end gap-3">
            <Button type="button" variant="secondary" onClick={() => { setData(initialState); setErrors({}) }}>Clear</Button>
            <Button type="submit" variant="primary" disabled={submitting}>{submitting ? 'Submitting...' : 'Submit Application'}</Button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default VolunteerPage
