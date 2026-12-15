import 'dotenv/config';
import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';

const PORT = Number(process.env.PORT) || 3000;

interface IncomingSmartFile {
  name: string;
  mimeType: string;
  base64Data?: string;
  textContent?: string;
}

const SMART_IMPORT_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    profile: {
      type: Type.OBJECT,
      properties: {
        nameBn: { type: Type.STRING, description: 'School name in Bengali' },
        nameEn: { type: Type.STRING, description: 'School name in English' },
        eiin: { type: Type.STRING, description: '6-digit EIIN number' },
        schoolCode: { type: Type.STRING, description: 'Board school code' },
        mpoCode: { type: Type.STRING, description: 'MPO code if mentioned' },
        mpoStatus: { type: Type.STRING, description: 'MPO status in Bengali (e.g., এমপিওভুক্ত)' },
        estDate: { type: Type.STRING, description: 'Establishment year or date (e.g., ১৯৯৩ or ০১/০১/১৯৯৩)' },
        type: { type: Type.STRING, description: 'Institution type in Bengali (e.g., মাধ্যমিক বিদ্যালয়)' },
        level: { type: Type.STRING, description: 'Academic level in Bengali (e.g., মাধ্যমিক)' },
        management: { type: Type.STRING, description: 'Management type in Bengali' },
        mpoDateLowerSecondary: { type: Type.STRING, description: 'Lower secondary MPO date' },
        mpoDateSecondary: { type: Type.STRING, description: 'Secondary MPO date' },
        recognitionValidUntil: { type: Type.STRING, description: 'Board recognition valid until date' },
        division: { type: Type.STRING, description: 'Division name in Bengali' },
        district: { type: Type.STRING, description: 'District name in Bengali' },
        upazila: { type: Type.STRING, description: 'Upazila/Thana name in Bengali' },
        postOffice: { type: Type.STRING, description: 'Post office name in Bengali' },
        postCode: { type: Type.STRING, description: 'Postal code' },
        union: { type: Type.STRING, description: 'Union or Municipality name in Bengali' },
        ward: { type: Type.STRING, description: 'Ward number in Bengali' },
        mouza: { type: Type.STRING, description: 'Mouza name in Bengali' },
        village: { type: Type.STRING, description: 'Village or street address in Bengali' },
        constituencyName: { type: Type.STRING, description: 'Parliamentary constituency name in Bengali' },
        phone: { type: Type.STRING, description: 'Office telephone number' },
        mobile: { type: Type.STRING, description: 'Official mobile number' },
        altMobile: { type: Type.STRING, description: 'Alternative mobile number' },
        email: { type: Type.STRING, description: 'Official email address' },
        website: { type: Type.STRING, description: 'Website domain or URL' },
        mottoBn: { type: Type.STRING, description: 'School motto or slogan in Bengali' },
        officeHoursBn: { type: Type.STRING, description: 'School office hours in Bengali' },
        breakingNews: { type: Type.STRING, description: 'Scrolling announcement or breaking news in Bengali' },
        chairmanNameBn: { type: Type.STRING, description: 'Managing Committee Chairman / President full name in Bengali' },
        chairmanNameEn: { type: Type.STRING, description: 'Managing Committee Chairman full name in English' },
        chairmanDesignationBn: { type: Type.STRING, description: 'Chairman designation in Bengali (e.g., সভাপতি, পরিচালনা পর্ষদ)' },
        chairmanDesignationEn: { type: Type.STRING, description: 'Chairman designation in English' },
        chairmanSubRoleBn: { type: Type.STRING, description: 'Chairman card tag in Bengali (e.g., পরিচালনা পর্ষদ)' },
        chairmanMessageBn: { type: Type.STRING, description: 'Chairman / President welcome message in Bengali (3-5 sentences)' },
        headNameBn: { type: Type.STRING, description: 'Headmaster or Principal full name in Bengali' },
        headNameEn: { type: Type.STRING, description: 'Headmaster or Principal full name in English' },
        headDesignationBn: { type: Type.STRING, description: 'Headmaster designation in Bengali (e.g., প্রধান শিক্ষক)' },
        headDesignationEn: { type: Type.STRING, description: 'Headmaster designation in English' },
        headSubRoleBn: { type: Type.STRING, description: 'Headmaster card tag in Bengali' },
        headQualificationBn: { type: Type.STRING, description: 'Headmaster academic qualification in Bengali' },
        headMessageBn: { type: Type.STRING, description: 'Headmaster welcome message in Bengali (3-5 sentences)' },
        historyBn: { type: Type.STRING, description: 'School introduction and history in Bengali (3-5 sentences)' },
        missionBn: { type: Type.STRING, description: 'School mission statement in Bengali' },
        visionBn: { type: Type.STRING, description: 'School vision statement in Bengali' },
        totalLandDecimals: { type: Type.NUMBER, description: 'Total land area in decimals' },
        khatianNos: { type: Type.STRING, description: 'Khatian numbers in Bengali' },
        dagNos: { type: Type.STRING, description: 'Dag numbers in Bengali' },
        buildingCoveragePercent: { type: Type.NUMBER, description: 'Building coverage percentage' },
        playgroundCoveragePercent: { type: Type.NUMBER, description: 'Playground coverage percentage' },
        shahidMinarCoveragePercent: { type: Type.NUMBER, description: 'Shahid Minar coverage percentage' },
        totalBuildings: { type: Type.NUMBER, description: 'Total school buildings' },
        totalClassrooms: { type: Type.NUMBER, description: 'Total classrooms' },
        multimediaClassrooms: { type: Type.NUMBER, description: 'Total multimedia classrooms' },
        totalComputers: { type: Type.NUMBER, description: 'Total computers in lab' },
        libraryBooks: { type: Type.NUMBER, description: 'Total books in library' }
      }
    },
    historyMilestones: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          yearBn: { type: Type.STRING },
          titleBn: { type: Type.STRING },
          descriptionBn: { type: Type.STRING },
          badgeBn: { type: Type.STRING }
        }
      }
    },
    serviceBoxes: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          titleBn: { type: Type.STRING },
          itemsBn: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          }
        }
      }
    },
    recentActivities: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          titleBn: { type: Type.STRING },
          dateBn: { type: Type.STRING },
          categoryBn: { type: Type.STRING },
          locationBn: { type: Type.STRING },
          descriptionBn: { type: Type.STRING }
        }
      }
    },
    staff: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          nameBn: { type: Type.STRING },
          nameEn: { type: Type.STRING },
          designationBn: { type: Type.STRING },
          subjectBn: { type: Type.STRING },
          qualificationBn: { type: Type.STRING },
          mobile: { type: Type.STRING },
          email: { type: Type.STRING },
          joiningDate: { type: Type.STRING },
          mpoDate: { type: Type.STRING },
          pdsId: { type: Type.STRING },
          bloodGroup: { type: Type.STRING },
          type: { type: Type.STRING, description: 'teaching or non-teaching' }
        }
      }
    },
    formerTeachers: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          nameBn: { type: Type.STRING },
          designationBn: { type: Type.STRING },
          subjectBn: { type: Type.STRING },
          tenureBn: { type: Type.STRING },
          qualificationBn: { type: Type.STRING },
          memoryNoteBn: { type: Type.STRING }
        }
      }
    },
    committee: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          nameBn: { type: Type.STRING },
          nameEn: { type: Type.STRING },
          roleBn: { type: Type.STRING },
          categoryBn: { type: Type.STRING },
          type: { type: Type.STRING },
          approvalDate: { type: Type.STRING },
          expireDate: { type: Type.STRING },
          occupationBn: { type: Type.STRING },
          qualificationBn: { type: Type.STRING },
          mobile: { type: Type.STRING }
        }
      }
    },
    formerCommittee: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          nameBn: { type: Type.STRING },
          roleBn: { type: Type.STRING },
          tenureBn: { type: Type.STRING },
          occupationBn: { type: Type.STRING },
          contributionBn: { type: Type.STRING }
        }
      }
    },
    studentStats: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          classNameBn: { type: Type.STRING },
          boys: { type: Type.NUMBER },
          girls: { type: Type.NUMBER },
          totalStudents: { type: Type.NUMBER },
          science: { type: Type.NUMBER },
          humanities: { type: Type.NUMBER },
          business: { type: Type.NUMBER },
          stipendHolders: { type: Type.NUMBER },
          stipendFemale: { type: Type.NUMBER },
          specialNeeds: { type: Type.NUMBER }
        }
      }
    },
    admissionConfig: {
      type: Type.OBJECT,
      properties: {
        academicSessionBn: { type: Type.STRING },
        applicationStartDateBn: { type: Type.STRING },
        applicationDeadlineBn: { type: Type.STRING },
        lotteryOrResultDateBn: { type: Type.STRING },
        admissionConfirmDeadlineBn: { type: Type.STRING },
        applicationFeeBn: { type: Type.STRING },
        helplinePhoneBn: { type: Type.STRING },
        officeHoursBn: { type: Type.STRING },
        headmasterNoteBn: { type: Type.STRING },
        requiredDocuments: {
          type: Type.ARRAY,
          items: { type: Type.STRING }
        }
      }
    },
    admissionClasses: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          classNameBn: { type: Type.STRING },
          departmentBn: { type: Type.STRING },
          totalSeats: { type: Type.NUMBER },
          vacantSeats: { type: Type.NUMBER },
          sessionFeeBn: { type: Type.STRING },
          admissionFeeBn: { type: Type.STRING },
          monthlyTuitionBn: { type: Type.STRING },
          minAgeRuleBn: { type: Type.STRING },
          eligibilityNoteBn: { type: Type.STRING }
        }
      }
    },
    feesConfig: {
      type: Type.OBJECT,
      properties: {
        academicYearBn: { type: Type.STRING },
        bankNameBn: { type: Type.STRING },
        bankBranchBn: { type: Type.STRING },
        bankAccountNameBn: { type: Type.STRING },
        bankAccountNoBn: { type: Type.STRING },
        bankRoutingNoBn: { type: Type.STRING },
        mobileBankingInfoBn: { type: Type.STRING },
        accountsOfficerNameBn: { type: Type.STRING },
        accountsHelplineBn: { type: Type.STRING },
        paymentDeadlineNoteBn: { type: Type.STRING }
      }
    },
    feeRows: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          classNameBn: { type: Type.STRING },
          departmentBn: { type: Type.STRING },
          monthlyTuitionNum: { type: Type.NUMBER },
          sessionFeeNum: { type: Type.NUMBER },
          admissionOrRenewalFeeNum: { type: Type.NUMBER },
          halfYearlyExamFeeNum: { type: Type.NUMBER },
          annualExamFeeNum: { type: Type.NUMBER }
        }
      }
    },
    boardResults: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          year: { type: Type.STRING },
          examNameBn: { type: Type.STRING },
          totalCandidates: { type: Type.NUMBER },
          totalPassed: { type: Type.NUMBER },
          gpa5Count: { type: Type.NUMBER },
          passRate: { type: Type.STRING }
        }
      }
    },
    meritoriousStudents: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          nameBn: { type: Type.STRING },
          nameEn: { type: Type.STRING },
          examYearBn: { type: Type.STRING },
          examNameBn: { type: Type.STRING },
          groupBn: { type: Type.STRING },
          resultBn: { type: Type.STRING },
          achievementBn: { type: Type.STRING },
          currentInstitutionBn: { type: Type.STRING }
        }
      }
    },
    academicCalendar: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          titleBn: { type: Type.STRING },
          startDate: { type: Type.STRING },
          endDate: { type: Type.STRING },
          type: { type: Type.STRING, description: 'holiday, exam, or event' }
        }
      }
    },
    onlineClasses: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          classNameBn: { type: Type.STRING },
          subjectBn: { type: Type.STRING },
          teacherNameBn: { type: Type.STRING },
          scheduleBn: { type: Type.STRING },
          platformBn: { type: Type.STRING },
          meetingLink: { type: Type.STRING },
          topicBn: { type: Type.STRING }
        }
      }
    },
    notices: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          titleBn: { type: Type.STRING },
          date: { type: Type.STRING },
          refNo: { type: Type.STRING },
          category: { type: Type.STRING, description: 'general, admission, exam, or academic' },
          contentBn: { type: Type.STRING }
        }
      }
    },
    facilities: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          titleBn: { type: Type.STRING },
          descriptionBn: { type: Type.STRING }
        }
      }
    },
    infrastructure: {
      type: Type.OBJECT,
      properties: {
        buildings: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              nameBn: { type: Type.STRING },
              typeBn: { type: Type.STRING },
              floorsBn: { type: Type.STRING },
              yearBuiltBn: { type: Type.STRING },
              totalRoomsBn: { type: Type.STRING },
              conditionBn: { type: Type.STRING },
              remarksBn: { type: Type.STRING }
            }
          }
        },
        roomAllocations: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              categoryBn: { type: Type.STRING },
              countBn: { type: Type.STRING },
              capacityBn: { type: Type.STRING },
              equipmentBn: { type: Type.STRING }
            }
          }
        },
        coCurricularItems: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              titleBn: { type: Type.STRING },
              scheduleBn: { type: Type.STRING },
              descriptionBn: { type: Type.STRING }
            }
          }
        }
      }
    },
    citizenCharter: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          serviceNameBn: { type: Type.STRING },
          requirementsBn: { type: Type.STRING },
          feeBn: { type: Type.STRING },
          timelineBn: { type: Type.STRING },
          responsiblePersonBn: { type: Type.STRING }
        }
      }
    },
    seo: {
      type: Type.OBJECT,
      properties: {
        metaTitle: { type: Type.STRING },
        metaDescription: { type: Type.STRING },
        keywords: { type: Type.STRING }
      }
    }
  }
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '35mb' }));

  // Smart Multimodal Document & Spreadsheet Extraction Endpoint
  app.post('/api/smart-import/extract', async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        res.status(400).json({
          error: 'GEMINI_API_KEY পাওয়া যায়নি। লোকাল স্ট্রাকচার্ড পার্সার ব্যবহার করা হচ্ছে।'
        });
        return;
      }

      const files: IncomingSmartFile[] = Array.isArray(req.body?.files) ? req.body.files : [];
      const customText: string = typeof req.body?.customText === 'string' ? req.body.customText.trim() : '';

      if (files.length === 0 && !customText) {
        res.status(400).json({ error: 'অনুগ্রহ করে অন্তত একটি ফাইল বা টেক্সট প্রদান করুন।' });
        return;
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build'
          }
        }
      });

      const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];

      for (const file of files) {
        if (
          file.base64Data &&
          (file.mimeType === 'application/pdf' || file.mimeType.startsWith('image/'))
        ) {
          parts.push({
            inlineData: {
              mimeType: file.mimeType,
              data: file.base64Data
            }
          });
          parts.push({
            text: `উপরের ফাইলটির নাম: ${file.name} (${file.mimeType})। এটি থেকে শিক্ষাপ্রতিষ্ঠানের সকল প্রাসঙ্গিক তথ্য এক্সট্র্যাক্ট করুন।`
          });
        } else if (file.textContent && file.textContent.trim()) {
          parts.push({
            text: `ফাইলের নাম: ${file.name}\nফাইলের বিষয়বস্তু:\n${file.textContent.slice(0, 65000)}`
          });
        }
      }

      if (customText) {
        parts.push({
          text: `প্রদত্ত অতিরিক্ত প্রাতিষ্ঠানিক তথ্য:\n${customText.slice(0, 55000)}`
        });
      }

      parts.push({
        text: `উপরের ডকুমেন্ট, ছবি বা টেক্সট থেকে শিক্ষাপ্রতিষ্ঠানের ওয়েবসাইটের সকল পেইজ ও মডিউলের জন্য প্রয়োজনীয় ডাটা নিখুঁতভাবে রিড করে নির্ধারিত JSON স্কিমা অনুযায়ী রিটার্ন করুন।
নিয়মাবলি:
১. প্রতিষ্ঠানের নাম, EIIN, ব্যানবেইস/এমপিও তারিখ, জমির খতিয়ান ও দাগ, ঠিকানা, মোবাইল, ইমেইল, প্রধান শিক্ষকের নাম ও বাণী (headNameBn, headMessageBn), ম্যানেজিং কমিটির সভাপতির নাম ও বাণী (chairmanNameBn, chairmanMessageBn), ইতিহাস, লক্ষ্য (missionBn) ও উদ্দেশ্য (visionBn) নিখুঁতভাবে এক্সট্র্যাক্ট করুন।
২. যদি প্রধান শিক্ষকের বাণী, সভাপতির বাণী বা প্রতিষ্ঠানের ইতিহাস ডকুমেন্টে সংক্ষিপ্ত থাকে, তবে প্রতিষ্ঠানের নাম ও তথ্যের ভিত্তিতে ৩-৪ বাক্যে প্রমিত ও মানসম্মত বাংলা বাণী ও ইতিহাস তৈরি করে দিন।
৩. শিক্ষক তালিকা, প্রাক্তন শিক্ষক, কমিটি সদস্য (সভাপতি থাকলে তার নাম chairmanNameBn-এও যুক্ত করুন), প্রাক্তন কমিটি, শ্রেণিভিত্তিক শিক্ষার্থী সংখ্যা, ভর্তি কনফিগ ও আসন, টিউশন ফি ও ব্যাংক তথ্য, বোর্ড ফলাফল, কৃতি শিক্ষার্থী, একাডেমিক ক্যালেন্ডার, অনলাইন ক্লাস, নোটিশ, অবকাঠামো ও ভবন, সিটিজেন চার্টার এবং এসইও তথ্য সংশ্লিষ্ট ফিল্ড ও অ্যারেতে যুক্ত করুন।`
      });

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: { parts },
        config: {
          systemInstruction:
            'You are an expert Bangladeshi educational institution (BANBEIS / Education Board) document data extractor. Extract complete, structured school CMS data accurately in Bengali and English according to the JSON schema.',
          responseMimeType: 'application/json',
          responseSchema: SMART_IMPORT_SCHEMA
        }
      });

      const rawJson = (response.text ?? '{}').trim();
      const parsed = JSON.parse(rawJson);

      res.json({
        success: true,
        extracted: parsed
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'ডকুমেন্ট রিড করতে সমস্যা হয়েছে।';
      res.status(500).json({
        error: msg
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(import.meta.dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`EduSite Studio server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
