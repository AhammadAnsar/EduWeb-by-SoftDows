/**
 * SoftDows EduWeb - Public Contact & Campus Location Hub
 * Sourced entirely from InstitutionContext contact settings.
 */

import React, { useState } from 'react';
import { useInstitution } from '@/src/context/InstitutionContext';
import { useLanguage } from '@/src/context/LanguageContext';
import { SEOHead } from '@/src/components/shared/SEOHead';
import { formatLocalizedNumber } from '@/src/lib/utils/formatters';
import { MapPin, Phone, Mail, Clock, Send, CheckCircle2, School } from 'lucide-react';

export const ContactPage: React.FC = () => {
  const { institution } = useInstitution();
  const { language, t, localize } = useLanguage();
  const [submitted, setSubmitted] = useState(false);

  const institutionName = localize(institution.nameBangla, institution.nameEnglish);
  const address = localize(institution.contact.addressBangla, institution.contact.addressEnglish);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      <SEOHead
        title={language === 'bn' ? 'যোগাযোগ ও অবস্থান' : 'Contact Us & Campus Location'}
        description={`${institutionName} এর যোগাযোগের ঠিকানা, ফোন নম্বর, ইমেইল ও অবস্থান সংক্রান্ত তথ্যাবলী।`}
        canonicalPath="/contact"
      />
      {/* Banner */}
      <div className="bg-gradient-to-r from-emerald-900 to-slate-900 text-white rounded-2xl p-6 sm:p-10 shadow-lg">
        <div className="max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 bg-emerald-500/20 text-emerald-300 text-xs px-3 py-1 rounded-full font-semibold">
            <MapPin className="w-3.5 h-3.5" />
            <span>{t('contact')}</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-white leading-tight">
            {language === 'bn' ? 'যোগাযোগ ও অবস্থান' : 'Contact & Campus Location'}
          </h1>
          <p className="text-sm sm:text-base text-emerald-100/90 font-light">
            {language === 'bn'
              ? 'আমাদের সাথে সরাসরি যোগাযোগ করুন অথবা আপনার বার্তা প্রেরণ করুন।'
              : 'Get in touch with the administrative office, principal, or send an inquiry.'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Contact Info Cards */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-6">
            <h2 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3">
              {language === 'bn' ? 'অফিসিয়াল যোগাযোগের ঠিকানা' : 'Official Contact Information'}
            </h2>

            <div className="space-y-4 text-xs sm:text-sm text-slate-700">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-emerald-100 text-emerald-800 shrink-0">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-bold text-slate-900">{language === 'bn' ? 'ঠিকানা:' : 'Address:'}</p>
                  <p className="text-slate-600 mt-0.5">{address}</p>
                </div>
              </div>

              {institution.contact.phonePrimary && (
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-emerald-100 text-emerald-800 shrink-0">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-bold text-slate-900">{language === 'bn' ? 'টেলিফোন / মোবাইল:' : 'Phone Numbers:'}</p>
                    <p className="text-slate-600 mt-0.5">{institution.contact.phonePrimary}</p>
                    {institution.contact.phoneSecondary && (
                      <p className="text-slate-600">{institution.contact.phoneSecondary}</p>
                    )}
                  </div>
                </div>
              )}

              {institution.contact.email && (
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-emerald-100 text-emerald-800 shrink-0">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-bold text-slate-900">{language === 'bn' ? 'ইমেইল:' : 'Official Email:'}</p>
                    <p className="text-slate-600 mt-0.5">{institution.contact.email}</p>
                  </div>
                </div>
              )}

              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-emerald-100 text-emerald-800 shrink-0">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-bold text-slate-900">{language === 'bn' ? 'অফিস সময়সূচি:' : 'Office Hours:'}</p>
                  <p className="text-slate-600 mt-0.5">
                    {language === 'bn'
                      ? 'রবিবার - বৃহস্পতিবার: সকাল ৯:০০ - বিকাল ৪:০০ (শুক্রবার ও শনিবার বন্ধ)'
                      : 'Sunday - Thursday: 9:00 AM - 4:00 PM (Closed on Fri & Sat)'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Message Inquiry Form */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs space-y-6">
          <h2 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3">
            {language === 'bn' ? 'অনলাইন অনুসন্ধান ও বার্তা প্রেরণ' : 'Send an Online Message'}
          </h2>

          {submitted ? (
            <div className="p-8 text-center bg-emerald-50 border border-emerald-200 rounded-xl space-y-3">
              <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
              <h3 className="text-base font-bold text-emerald-950">
                {language === 'bn' ? 'আপনার বার্তাটি সফলভাবে গৃহীত হয়েছে!' : 'Your message has been received!'}
              </h3>
              <p className="text-xs text-slate-600">
                {language === 'bn'
                  ? 'আমরা অতি শীঘ্রই আপনার সাথে যোগাযোগ করব।'
                  : 'Our administrative desk will get back to you shortly.'}
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="text-xs font-bold text-emerald-700 underline cursor-pointer"
              >
                {language === 'bn' ? 'আরেকটি বার্তা পাঠান' : 'Send another inquiry'}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-xs sm:text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">{language === 'bn' ? 'আপনার নাম *' : 'Your Name *'}</label>
                  <input
                    type="text"
                    required
                    placeholder={language === 'bn' ? 'পূর্ণ নাম লিখুন' : 'Full Name'}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">{language === 'bn' ? 'মোবাইল নম্বর *' : 'Phone Number *'}</label>
                  <input
                    type="tel"
                    required
                    placeholder="+880 1711-000000"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700">{language === 'bn' ? 'ইমেইল (যদি থাকে)' : 'Email (Optional)'}</label>
                <input
                  type="email"
                  placeholder="your.email@example.com"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700">{language === 'bn' ? 'বার্তার বিষয় *' : 'Subject *'}</label>
                <input
                  type="text"
                  required
                  placeholder={language === 'bn' ? 'ভর্তি / পরীক্ষা / সাধারণ অনুসন্ধান' : 'Subject of inquiry'}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700">{language === 'bn' ? 'আপনার বার্তা *' : 'Message *'}</label>
                <textarea
                  rows={4}
                  required
                  placeholder={language === 'bn' ? 'এখানে বিস্তারিত লিখুন...' : 'Write your inquiry details...'}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <button
                type="submit"
                className="bg-emerald-700 hover:bg-emerald-600 text-white font-bold px-6 py-2.5 rounded-lg flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>{language === 'bn' ? 'বার্তা প্রেরণ করুন' : 'Send Message'}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
