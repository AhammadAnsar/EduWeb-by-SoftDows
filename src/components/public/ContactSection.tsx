import React, { useState } from 'react';
import { useSchool } from '../../context/SchoolContext';
import { getPublishedEmergencyHotlines } from '../../data/emergencyHotlinesData';
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Send,
  CheckCircle,
  Siren,
  PhoneCall
} from 'lucide-react';

export const ContactSection: React.FC = () => {
  const { data, language } = useSchool();
  const isBn = language === 'bn';

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.message) return;
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setFormData({ name: '', email: '', phone: '', subject: '', message: '' });
    }, 4000);
  };

  return (
    <section id="contact" className="bg-[#F8FAFC] py-12 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4">
        {/* Section Header */}
        <div className="mb-8 pb-3 border-b border-slate-200">
          <span className="text-xs font-bold uppercase tracking-wider text-[#005A43]">
            {isBn ? 'যোগাযোগ ও অবস্থান' : 'Contact & Location'}
          </span>
          <h2 className="text-xl md:text-2xl font-bold text-slate-900 mt-0.5">
            {isBn ? `${data.profile.nameBn} — দাপ্তরিক কার্যালয় ও ঠিকানা` : `${data.profile.nameEn} — Office & Address`}
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Contact Details (5 cols) */}
          <div className="lg:col-span-5 bg-white p-6 rounded-xl border border-slate-200 space-y-5">
            <div>
              <h3 className="font-bold text-slate-900 text-base mb-3">
                {isBn ? 'ঠিকানা ও অবস্থান তথ্য' : 'Address & Geo-location'}
              </h3>
              <div className="space-y-3 text-xs text-slate-600">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#005A43] shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-slate-900 block">{data.profile.nameBn}</strong>
                    <span>গ্রাম: {data.profile.village}, মৌজা: {data.profile.mouza}, ওয়ার্ড নং: {data.profile.ward}</span>
                    <span className="block">ডাকঘর: {data.profile.postOffice} - {data.profile.postCode}, ইউনিয়ন: {data.profile.union}</span>
                    <span className="block">উপজেলা: {data.profile.upazila}, জেলা: {data.profile.district}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-2 border-t border-slate-100">
                  <Phone className="w-4 h-4 text-[#005A43] shrink-0" />
                  <div>
                    <span className="text-slate-500">{isBn ? 'ফোন / মোবাইল:' : 'Phone:'}</span>{' '}
                    <strong className="text-slate-900 font-mono">{data.profile.phone}</strong>,{' '}
                    <strong className="text-slate-900 font-mono">{data.profile.mobile}</strong>
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-2 border-t border-slate-100">
                  <Mail className="w-4 h-4 text-[#005A43] shrink-0" />
                  <div>
                    <span className="text-slate-500">{isBn ? 'ই-মেইল:' : 'Email:'}</span>{' '}
                    <strong className="text-slate-900 font-mono">{data.profile.email}</strong>
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-2 border-t border-slate-100">
                  <Clock className="w-4 h-4 text-[#005A43] shrink-0" />
                  <div>
                    <span className="text-slate-500">{isBn ? 'অফিস খোলা:' : 'Office Hours:'}</span>{' '}
                    <strong className="text-slate-900">রবিবার - বৃহস্পতিবার (সকাল ৯:০০ - বিকেল ৪:৩০)</strong>
                  </div>
                </div>
              </div>
            </div>

            {/* National Helplines — Controlled dynamically from CMS */}
            {(() => {
              const publishedHotlines = getPublishedEmergencyHotlines(data.emergencyHotlines).slice(0, 4);
              if (publishedHotlines.length === 0) return null;
              return (
                <div className="pt-4 border-t border-slate-200">
                  <span className="text-xs font-bold text-slate-800 block mb-2.5">
                    {isBn ? 'জরুরি সেবা নম্বরসমূহ:' : 'National Helplines:'}
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {publishedHotlines.map((item, idx) => {
                      const isRed = Boolean(item.urgent) || idx % 2 === 0;
                      return (
                        <a
                          key={item.id}
                          href={`tel:${item.dialCode}`}
                          className={`flex items-center gap-2 bg-white hover:bg-[#F6FAF7] text-slate-900 p-2.5 rounded-lg border font-semibold transition-colors ${
                            isRed ? 'border-[#C62828]/35' : 'border-[#006A4E]/35'
                          }`}
                        >
                          {isRed ? (
                            <Siren className="w-4 h-4 text-[#C62828] shrink-0" />
                          ) : (
                            <PhoneCall className="w-4 h-4 text-[#006A4E] shrink-0" />
                          )}
                          <span className="truncate">
                            <strong className={isRed ? 'text-[#C62828]' : 'text-[#006A4E]'}>
                              {item.numberBn}
                            </strong>{' '}
                            — {item.titleBn}
                          </span>
                        </a>
                      );
                    })}
                  </div>
                </div>
              );
            })()}
          </div>

          {/* Interactive Contact / Inquiry Form (7 cols) */}
          <div className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-xl border border-slate-200">
            <h3 className="font-bold text-slate-900 text-base mb-1">
              {isBn ? 'অনলাইন বার্তা ও অনুসন্ধান' : 'Send an Inquiry / Message'}
            </h3>
            <p className="text-xs text-slate-500 mb-6">
              {isBn
                ? 'ভর্তি, টিসি বা যে কোনো তথ্যের জন্য বিদ্যালয় কর্তৃপক্ষের কাছে সরাসরি বার্তা পাঠান।'
                : 'Directly submit academic inquiries or feedback to the school office.'}
            </p>

            {submitted ? (
              <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl p-6 text-center space-y-2">
                <CheckCircle className="w-10 h-10 text-emerald-600 mx-auto" />
                <h4 className="font-bold text-base">{isBn ? 'আপনার বার্তা সফলভাবে গৃহীত হয়েছে!' : 'Inquiry Sent Successfully!'}</h4>
                <p className="text-xs text-emerald-700">
                  {isBn
                    ? 'বিদ্যালয় প্রশাসন শীঘ্রই আপনার সাথে যোগাযোগ করবে। ধন্যবাদ।'
                    : 'The administration will review and respond to your inquiry shortly.'}
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">
                      {isBn ? 'আপনার নাম *' : 'Your Name *'}
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder={isBn ? 'যেমন: মোহাম্মদ করিম' : 'e.g. John Doe'}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">
                      {isBn ? 'মোবাইল নম্বর *' : 'Mobile Number *'}
                    </label>
                    <input
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="017XXXXXXXX"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:bg-white font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">
                      {isBn ? 'ই-মেইল (ঐচ্ছিক)' : 'Email (Optional)'}
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="example@mail.com"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">
                      {isBn ? 'বিষয়' : 'Subject'}
                    </label>
                    <select
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:bg-white"
                    >
                      <option value="">{isBn ? 'বিষয় নির্বাচন করুন' : 'Select Subject'}</option>
                      <option value="admission">{isBn ? 'ভর্তি সংক্রান্ত তথ্য' : 'Admission Inquiry'}</option>
                      <option value="results">{isBn ? 'ফলাফল ও প্রশংসাপত্র' : 'Results / TC'}</option>
                      <option value="fees">{isBn ? 'ফি ও উপবৃত্তি' : 'Fees & Stipend'}</option>
                      <option value="other">{isBn ? 'অন্যান্য জিজ্ঞাসা' : 'Other'}</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">
                    {isBn ? 'আপনার বার্তা বা বিস্তারিত *' : 'Message *'}
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder={isBn ? 'আপনার অনুসন্ধান বা বার্তাটি এখানে লিখুন...' : 'Write your message here...'}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:bg-white"
                  />
                </div>

                <button
                  type="submit"
                  className="flex items-center justify-center gap-2 w-full py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white font-bold rounded-lg shadow-xs transition-colors cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isBn ? 'বার্তা পাঠান' : 'Submit Message'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
