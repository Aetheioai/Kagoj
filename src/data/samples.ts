import { BiodataData, CVData } from '../types/builder';
import samplePortraitImg from '../assets/images/sample_portrait_bd_1795659051413.jpg';
import { EMPTY_BIODATA, EMPTY_CV } from './empty';

export { EMPTY_BIODATA, EMPTY_CV };

export const SAMPLE_PORTRAIT_URL = samplePortraitImg;



export const SAMPLE_CV_EN: CVData = {
  fullName: 'Tanvir Ahmed Chowdhury',
  headline: 'Business & Financial Analyst | MBA (Finance), University of Dhaka',
  phone: '+880 1712-485920',
  email: 'tanvir.chowdhury@example.com',
  presentAddress: 'House 24, Road 9/A, Dhanmondi, Dhaka-1209',
  portfolioLink: 'linkedin.com/in/tanvir-chowdhury-bd',
  photo: SAMPLE_PORTRAIT_URL,
  showPhoto: true,
  careerObjective:
    'Detail-oriented finance and business graduate seeking a responsible position in a reputed commercial bank, corporate house, or development organization in Bangladesh where analytical rigor, financial modeling, and clear stakeholder communication can drive measurable organizational growth.',
  education: [
    {
      id: 'edu-1',
      examTitle: 'MBA',
      groupOrMajor: 'Finance',
      institution: 'Faculty of Business Studies, University of Dhaka',
      boardOrUniversity: 'University of Dhaka',
      passingYear: '2024',
      result: '3.78',
      scale: '4.00',
    },
    {
      id: 'edu-2',
      examTitle: 'BBA (Honours)',
      groupOrMajor: 'Finance & Banking',
      institution: 'Faculty of Business Studies, University of Dhaka',
      boardOrUniversity: 'University of Dhaka',
      passingYear: '2023',
      result: '3.71',
      scale: '4.00',
    },
    {
      id: 'edu-3',
      examTitle: 'HSC',
      groupOrMajor: 'Business Studies',
      institution: 'Notre Dame College, Dhaka',
      boardOrUniversity: 'Dhaka Board',
      passingYear: '2018',
      result: '5.00',
      scale: '5.00',
    },
    {
      id: 'edu-4',
      examTitle: 'SSC',
      groupOrMajor: 'Business Studies',
      institution: "Motijheel Govt. Boys' High School",
      boardOrUniversity: 'Dhaka Board',
      passingYear: '2016',
      result: '5.00',
      scale: '5.00',
    },
  ],
  experience: [
    {
      id: 'exp-1',
      role: 'Management Trainee — Credit Risk',
      organization: 'Eastern Mercantile Bank PLC',
      location: 'Motijheel, Dhaka',
      duration: 'Jan 2025 – Present',
      bullets:
        'Analyze SME and corporate loan proposals, cash-flow statements, and collateral valuations in line with Bangladesh Bank guidelines.\nPrepare monthly portfolio risk dashboards in Excel and Power BI for senior credit committee review.\nCoordinate with 6 branch relationship managers to shorten proposal turnaround time by 22%.',
    },
    {
      id: 'exp-2',
      role: 'Finance & Research Intern',
      organization: 'BRAC Social Innovation & Finance Unit',
      location: 'Mohakhali, Dhaka',
      duration: 'Jul 2024 – Dec 2024',
      bullets:
        'Assisted in microfinance repayment trend analysis across 14 districts in northern Bangladesh.\nDrafted quarterly donor compliance summaries and reconciliation spreadsheets with zero audit discrepancies.',
    },
  ],
  technicalSkills:
    'Financial Modeling, Credit Appraisal, Ratio Analysis, Budgeting & Forecasting, Bangladesh Bank Reporting Compliance',
  softwareTools:
    'Microsoft Excel (Pivot Tables, XLOOKUP, Macros), Power BI, MS Word, PowerPoint, TallyPrime, Bijoy & Avro Bangla Typing',
  languages: 'Bangla (Native — Fluent in reading, writing & speaking), English (Proficient — IELTS 7.5)',
  projects: [
    {
      id: 'proj-1',
      title: 'Liquidity & Non-Performing Loan Analysis of Scheduled Banks in Bangladesh',
      subtitle: 'MBA Research Monograph',
      year: '2024',
      description:
        'Evaluated 10-year annual reports of 12 DSE-listed private commercial banks to identify key liquidity stress indicators.',
      link: '',
    },
  ],
  trainings: [
    {
      id: 'trn-1',
      title: 'Financial Modeling & Corporate Valuation Bootcamp',
      organization: 'Bangladesh Institute of Bank Management (BIBM)',
      year: '2024',
      duration: '4 Weeks',
    },
    {
      id: 'trn-2',
      title: 'Advanced Excel & Data Analytics for Business',
      organization: 'IBA Executive Development Program',
      year: '2023',
      duration: '6 Weeks',
    },
  ],
  personalInfo: {
    fatherName: 'Md. Shafiqul Islam Chowdhury',
    motherName: 'Hosne Ara Begum',
    dateOfBirth: '1999-08-14',
    nationality: 'Bangladeshi (by birth)',
    religion: 'Islam',
    maritalStatus: 'Unmarried',
    gender: 'Male',
    bloodGroup: 'B+',
    permanentAddress: 'Village: Tilagarh, P.O.: Sylhet-3100, Upazila: Sylhet Sadar, District: Sylhet',
    nidNumber: '',
  },
  references: [
    {
      id: 'ref-1',
      name: 'Dr. Mahmudur Rahman',
      designation: 'Professor, Department of Finance',
      organization: 'University of Dhaka',
      phone: '+880 1711-002341',
      email: 'm.rahman@du.example.edu',
      relationship: 'Academic Supervisor',
    },
    {
      id: 'ref-2',
      name: 'Farhana Yasmin',
      designation: 'Senior Vice President, Credit Risk Division',
      organization: 'Eastern Mercantile Bank PLC',
      phone: '+880 1819-330412',
      email: 'farhana.y@embplc.example.com',
      relationship: 'Line Manager',
    },
  ],
  declaration:
    'I hereby declare that all the information stated above is true and accurate to the best of my knowledge and belief.',
  declarationDate: 'November 25, 2026',
  signatureName: 'Tanvir Ahmed Chowdhury',
  customSections: [],
};

export const SAMPLE_CV_BN: CVData = {
  fullName: 'তানভীর আহমেদ চৌধুরী',
  headline: 'ফাইন্যান্স ও বিজনেস অ্যানালিস্ট | এমবিএ (ফাইন্যান্স), ঢাকা বিশ্ববিদ্যালয়',
  phone: '০১৭১২-৪৮৫৯২০',
  email: 'tanvir.chowdhury@example.com',
  presentAddress: 'বাড়ি ২৪, রোড ৯/এ, ধানমন্ডি, ঢাকা-১২০৯',
  portfolioLink: 'linkedin.com/in/tanvir-chowdhury-bd',
  photo: SAMPLE_PORTRAIT_URL,
  showPhoto: true,
  careerObjective:
    'দেশের একটি স্বনামধন্য ব্যাংক, কর্পোরেট প্রতিষ্ঠান বা উন্নয়ন সংস্থায় দায়িত্বশীল পদে কাজ করতে আগ্রহী, যেখানে আমার আর্থিক বিশ্লেষণ, প্রতিবেদন তৈরি ও দলগত কাজের অভিজ্ঞতা প্রতিষ্ঠানের উন্নয়নে কার্যকর ভূমিকা রাখবে।',
  education: [
    {
      id: 'edu-bn-1',
      examTitle: 'এমবিএ (স্নাতকোত্তর)',
      groupOrMajor: 'ফাইন্যান্স',
      institution: 'ব্যবসায় শিক্ষা অনুষদ, ঢাকা বিশ্ববিদ্যালয়',
      boardOrUniversity: 'ঢাকা বিশ্ববিদ্যালয়',
      passingYear: '২০২৪',
      result: '৩.৭৮',
      scale: '৪.০০',
    },
    {
      id: 'edu-bn-2',
      examTitle: 'বিবিএ (স্নাতক সম্মান)',
      groupOrMajor: 'ফাইন্যান্স অ্যান্ড ব্যাংকিং',
      institution: 'ব্যবসায় শিক্ষা অনুষদ, ঢাকা বিশ্ববিদ্যালয়',
      boardOrUniversity: 'ঢাকা বিশ্ববিদ্যালয়',
      passingYear: '২০২৩',
      result: '৩.৭১',
      scale: '৪.০০',
    },
    {
      id: 'edu-bn-3',
      examTitle: 'এইচএসসি',
      groupOrMajor: 'ব্যবসায় শিক্ষা',
      institution: 'নটর ডেম কলেজ, ঢাকা',
      boardOrUniversity: 'ঢাকা বোর্ড',
      passingYear: '২০১৮',
      result: '৫.০০',
      scale: '৫.০০',
    },
    {
      id: 'edu-bn-4',
      examTitle: 'এসএসসি',
      groupOrMajor: 'ব্যবসায় শিক্ষা',
      institution: 'মতিঝিল সরকারি বালক উচ্চ বিদ্যালয়',
      boardOrUniversity: 'ঢাকা বোর্ড',
      passingYear: '২০১৬',
      result: '৫.০০',
      scale: '৫.০০',
    },
  ],
  experience: [
    {
      id: 'exp-bn-1',
      role: 'ম্যানেজমেন্ট ট্রেইনি — ক্রেডিট রিস্ক বিভাগ',
      organization: 'ইস্টার্ন মার্কেন্টাইল ব্যাংক পিএলসি',
      location: 'মতিঝিল, ঢাকা',
      duration: 'জানুয়ারি ২০২৫ – বর্তমান',
      bullets:
        'বাংলাদেশ ব্যাংকের নীতিমালা অনুযায়ী এসএমই ও কর্পোরেট ঋণ প্রস্তাব এবং আর্থিক বিবরণী বিশ্লেষণ।\nসিনিয়র ক্রেডিট কমিটির জন্য এক্সেল ও পাওয়ার বিআই-এ মাসিক ঝুঁকি প্রতিবেদন তৈরি।\n৬টি শাখার কর্মকর্তাদের সাথে সমন্বয় করে ঋণ যাচাই প্রক্রিয়ার সময় ২২% হ্রাস।',
    },
    {
      id: 'exp-bn-2',
      role: 'ফাইন্যান্স ও গবেষণা ইন্টার্ন',
      organization: 'ব্র্যাক সোশ্যাল ইনোভেশন ইউনিট',
      location: 'মহাখালী, ঢাকা',
      duration: 'জুলাই ২০২৪ – ডিসেম্বর ২০২৪',
      bullets:
        'উত্তরাঞ্চলের ১৪টি জেলার ক্ষুদ্রঋণ আদায় প্রবণতা বিশ্লেষণে সহায়তা।\nত্রৈমাসিক দাতা প্রতিবেদন ও হিসাব সমন্বয় বিবরণী প্রস্তুতি।',
    },
  ],
  technicalSkills:
    'আর্থিক বিশ্লেষণ, ক্রেডিট অ্যাপ্রেইজাল, বাজেট প্রণয়ন, ব্যাংকিং কমপ্লায়েন্স ও প্রতিবেদন তৈরি',
  softwareTools:
    'এমএস এক্সেল (অ্যাডভান্সড), পাওয়ার বিআই, এমএস ওয়ার্ড, পাওয়ারপয়েন্ট, বিজয় ও অভ্র বাংলা টাইপিং',
  languages: 'বাংলা (মাতৃভাষা — বলা, পড়া ও লেখায় সম্পূর্ণ দক্ষ), ইংরেজি (পেশাগত মানের দক্ষতা)',
  projects: [
    {
      id: 'proj-bn-1',
      title: 'বাংলাদেশের তফসিলি ব্যাংকগুলোর তারল্য ও খেলাপি ঋণ বিশ্লেষণ',
      subtitle: 'এমবিএ গবেষণা প্রবন্ধ',
      year: '২০২৪',
      description: 'ডিএসই তালিকাভুক্ত ১২টি বেসরকারি ব্যাংকের ১০ বছরের বার্ষিক আর্থিক প্রতিবেদন পর্যালোচনা।',
      link: '',
    },
  ],
  trainings: [
    {
      id: 'trn-bn-1',
      title: 'ফাইন্যান্সিয়াল মডেলিং ও কর্পোরেট ভ্যালুয়েশন প্রশিক্ষণ',
      organization: 'বাংলাদেশ ইনস্টিটিউট অব ব্যাংক ম্যানেজমেন্ট (বিআইবিএম)',
      year: '২০২৪',
      duration: '৪ সপ্তাহ',
    },
  ],
  personalInfo: {
    fatherName: 'মোঃ শফিকুল ইসলাম চৌধুরী',
    motherName: 'হোসনে আরা বেগম',
    dateOfBirth: '1999-08-14',
    nationality: 'বাংলাদেশি (জন্মসূত্রে)',
    religion: 'ইসলাম',
    maritalStatus: 'অবিবাহিত',
    gender: 'পুরুষ',
    bloodGroup: 'বি পজিটিভ (B+)',
    permanentAddress: 'গ্রাম: টিলাগড়, ডাকঘর: সিলেট-৩১০০, উপজেলা: সিলেট সদর, জেলা: সিলেট',
    nidNumber: '',
  },
  references: [
    {
      id: 'ref-bn-1',
      name: 'ড. মাহমুদুর রহমান',
      designation: 'অধ্যাপক, ফাইন্যান্স বিভাগ',
      organization: 'ঢাকা বিশ্ববিদ্যালয়',
      phone: '০১৭১১-০০২৩৪১',
      email: 'm.rahman@du.example.edu',
      relationship: 'একাডেমিক তত্ত্বাবধায়ক',
    },
    {
      id: 'ref-bn-2',
      name: 'ফারহানা ইয়াসমিন',
      designation: 'সিনিয়র ভাইস প্রেসিডেন্ট, ক্রেডিট রিস্ক বিভাগ',
      organization: 'ইস্টার্ন মার্কেন্টাইল ব্যাংক পিএলসি',
      phone: '০১৮১৯-৩৩০৪১২',
      email: 'farhana.y@embplc.example.com',
      relationship: 'কর্মস্থলের তত্ত্বাবধায়ক',
    },
  ],
  declaration:
    'আমি এই মর্মে ঘোষণা করছি যে, উপরে প্রদত্ত সকল তথ্য আমার জানামতে সম্পূর্ণ সত্য ও সঠিক।',
  declarationDate: '২৫ নভেম্বর ২০২৬',
  signatureName: 'তানভীর আহমেদ চৌধুরী',
  customSections: [],
};

export const SAMPLE_BIODATA_EN: BiodataData = {
  invocationPreset: 'bismillah_ar_en',
  customInvocation: '',
  photo: SAMPLE_PORTRAIT_URL,
  showPhoto: true,
  fullName: 'Mahmudul Hasan Rafi',
  gender: 'Male',
  dateOfBirth: '1997-11-12',
  ageOverride: '',
  height: `5' 9"`,
  bloodGroup: 'O+',
  maritalStatus: 'Never Married',
  religion: 'Islam (Sunni)',
  nationality: 'Bangladeshi',
  complexion: 'Fair / Wheatish',
  weight: '70 kg',
  lifestylePractice: 'Practicing Muslim, prays five times daily, non-smoker, family-oriented',
  occupation: 'Senior Software Engineer',
  workplace: 'Brain Station Engineering Ltd., Mohakhali, Dhaka',
  income: '',
  education: [
    {
      id: 'bio-edu-1',
      examTitle: 'BSc in Computer Science & Engineering',
      groupOrMajor: 'CSE',
      institution: 'Bangladesh University of Engineering and Technology (BUET)',
      boardOrUniversity: 'BUET',
      passingYear: '2021',
      result: '3.68',
      scale: '4.00',
    },
    {
      id: 'bio-edu-2',
      examTitle: 'HSC',
      groupOrMajor: 'Science',
      institution: 'Dhaka College',
      boardOrUniversity: 'Dhaka Board',
      passingYear: '2016',
      result: '5.00',
      scale: '5.00',
    },
    {
      id: 'bio-edu-3',
      examTitle: 'SSC',
      groupOrMajor: 'Science',
      institution: 'Cumilla Zilla School',
      boardOrUniversity: 'Cumilla Board',
      passingYear: '2014',
      result: '5.00',
      scale: '5.00',
    },
  ],
  fatherName: 'Md. Abdul Halim',
  fatherOccupation: 'Retired Deputy Secretary, Ministry of Public Administration',
  motherName: 'Mst. Nasima Akter',
  motherOccupation: 'Homemaker (BA, Eden Mohila College)',
  siblings: [
    {
      id: 'sib-1',
      relation: 'Elder Sister (1)',
      details: 'Married — Assistant Professor of Economics at a Govt. College; Brother-in-law is a Civil Engineer (PWD)',
    },
    {
      id: 'sib-2',
      relation: 'Younger Brother (1)',
      details: 'Unmarried — Final-year BBA student, North South University',
    },
  ],
  extendedFamilyNote:
    'Paternal Uncle: Retired Bank Manager (Sonali Bank). Maternal Uncle: Senior Consultant Physician, Cumilla Medical College.',
  familyBackgroundNote:
    'A warm, educated, and well-knit middle-class Bangladeshi family settled in Uttara, Dhaka with strong roots in Cumilla.',
  presentAddress: 'Sector 7, Road 18, Uttara, Dhaka-1230 (Own Apartment)',
  permanentVillage: 'Shaktola',
  permanentUpazila: 'Cumilla Sadar Dakshin',
  permanentDistrict: 'Cumilla',
  aboutMe:
    'Calm, grounded, and respectful of family values. I enjoy balancing a fulfilling engineering career with quality time alongside family, weekend reading, and travelling within Bangladesh.',
  hobbies: 'Reading Bengali literature, badminton, photography, and exploring quiet countryside places.',
  expectedAge: '22 – 26 years',
  expectedHeight: `5' 2" – 5' 6"`,
  expectedEducation: 'Honours / BSc / MBBS / Masters (studying or completed)',
  expectedProfession: 'Open to career or homemaker — completely her choice',
  expectedLocation: 'Dhaka / Cumilla / Nearby districts (flexible for the right family)',
  expectedQualities:
    'Kind-hearted, respectful toward elders, well-mannered, practicing religious values, and from a harmonious educated family.',
  guardianName: 'Md. Abdul Halim',
  guardianRelation: 'Father',
  guardianPhone: '+880 1711-842910 (WhatsApp Available)',
  guardianEmail: 'halim.family.dhaka@example.com',
  customSections: [],
};

export const SAMPLE_BIODATA_BN: BiodataData = {
  invocationPreset: 'bismillah_ar_bn',
  customInvocation: '',
  photo: SAMPLE_PORTRAIT_URL,
  showPhoto: true,
  fullName: 'মাহমুদুল হাসান রাফি',
  gender: 'পাত্র',
  dateOfBirth: '1997-11-12',
  ageOverride: '২৯ বছর',
  height: '৫ ফুট ৯ ইঞ্চি',
  bloodGroup: 'ও পজিটিভ (O+)',
  maritalStatus: 'অবিবাহিত',
  religion: 'ইসলাম (সুন্নি)',
  nationality: 'বাংলাদেশি',
  complexion: 'উজ্জ্বল শ্যামলা',
  weight: '৭০ কেজি',
  lifestylePractice: 'নিয়মিত পাঁচ ওয়াক্ত নামাজ আদায় করেন, অধূমপায়ী ও পারিবারিক মূল্যবোধে বিশ্বাসী',
  occupation: 'সিনিয়র সফটওয়্যার ইঞ্জিনিয়ার',
  workplace: 'ব্রেইন স্টেশন ইঞ্জিনিয়ারিং লিমিটেড, মহাখালী, ঢাকা',
  income: '',
  education: [
    {
      id: 'bio-bn-edu-1',
      examTitle: 'বিএসসি ইন কম্পিউটার সায়েন্স অ্যান্ড ইঞ্জিনিয়ারিং',
      groupOrMajor: 'সিএসই',
      institution: 'বাংলাদেশ প্রকৌশল বিশ্ববিদ্যালয় (বুয়েট)',
      boardOrUniversity: 'বুয়েট',
      passingYear: '২০২১',
      result: '৩.৬৮',
      scale: '৪.০০',
    },
    {
      id: 'bio-bn-edu-2',
      examTitle: 'এইচএসসি',
      groupOrMajor: 'বিজ্ঞান',
      institution: 'ঢাকা কলেজ',
      boardOrUniversity: 'ঢাকা বোর্ড',
      passingYear: '২০১৬',
      result: '৫.০০',
      scale: '৫.০০',
    },
    {
      id: 'bio-bn-edu-3',
      examTitle: 'এসএসসি',
      groupOrMajor: 'বিজ্ঞান',
      institution: 'কুমিল্লা জিলা স্কুল',
      boardOrUniversity: 'কুমিল্লা বোর্ড',
      passingYear: '২০১৪',
      result: '৫.০০',
      scale: '৫.০০',
    },
  ],
  fatherName: 'মোঃ আব্দুল হালিম',
  fatherOccupation: 'অবসরপ্রাপ্ত উপসচিব, জনপ্রশাসন মন্ত্রণালয়',
  motherName: 'মোসাঃ নাসিমা আক্তার',
  motherOccupation: 'গৃহিণী (স্নাতক, ইডেন মহিলা কলেজ)',
  siblings: [
    {
      id: 'sib-bn-1',
      relation: 'বড় বোন (১ জন)',
      details: 'বিবাহিত — সরকারি কলেজের অর্থনীতি বিভাগের সহকারী অধ্যাপক; দুলাভাই গণপূর্ত বিভাগের প্রকৌশলী',
    },
    {
      id: 'sib-bn-2',
      relation: 'ছোট ভাই (১ জন)',
      details: 'অবিবাহিত — নর্থ সাউথ বিশ্ববিদ্যালয়ে বিবিএ শেষ বর্ষে অধ্যয়নরত',
    },
  ],
  extendedFamilyNote:
    'চাচা: অবসরপ্রাপ্ত ব্যাংক ম্যানেজার (সোনালী ব্যাংক)। মামা: সিনিয়র কনসালটেন্ট চিকিৎসক, কুমিল্লা মেডিকেল কলেজ।',
  familyBackgroundNote:
    'ঢাকার উত্তরায় নিজস্ব ফ্ল্যাটে বসবাসরত শিক্ষিত, মার্জিত ও ধর্মীয় মূল্যবোধসম্পন্ন পরিবার।',
  presentAddress: 'সেক্টর ৭, রোড ১৮, উত্তরা, ঢাকা-১২৩০ (নিজস্ব ফ্ল্যাট)',
  permanentVillage: 'শক্তলা',
  permanentUpazila: 'কুমিল্লা সদর দক্ষিণ',
  permanentDistrict: 'কুমিল্লা',
  aboutMe:
    'শান্ত, দায়িত্বশীল ও পারিবারিক মূল্যবোধসম্পন্ন। কর্মজীবনের পাশাপাশি পরিবারের সাথে সময় কাটাতে, বই পড়তে ও ভ্রমণ করতে ভালোবাসি।',
  hobbies: 'বাংলা সাহিত্য পাঠ, ব্যাডমিন্টন খেলা, ফটোগ্রাফি ও ভ্রমণ।',
  expectedAge: '২২ – ২৬ বছর',
  expectedHeight: '৫ ফুট ২ ইঞ্চি – ৫ ফুট ৬ ইঞ্চি',
  expectedEducation: 'স্নাতক / স্নাতকোত্তর / এমবিবিএস (অধ্যয়নরত বা সম্পন্ন)',
  expectedProfession: 'চাকরি বা গৃহিণী — পাত্রীর নিজস্ব পছন্দের প্রতি সম্পূর্ণ শ্রদ্ধাশীল',
  expectedLocation: 'ঢাকা / কুমিল্লা বা দেশের যেকোনো জেলার সম্ভ্রান্ত শিক্ষিত পরিবার',
  expectedQualities:
    'ধর্মপরায়ণ, নম্র, শিক্ষিত ও পারিবারিক মূল্যবোধের প্রতি শ্রদ্ধাশীল।',
  guardianName: 'মোঃ আব্দুল হালিম',
  guardianRelation: 'পিতা',
  guardianPhone: '০১৭১১-৮৪২৯১০ (হোয়াটসঅ্যাপ আছে)',
  guardianEmail: 'halim.family.dhaka@example.com',
  customSections: [],
};

// =========================================================================
// DEDICATED 1-PAGE SAMPLE PROFILES (ENGINEERED TO FIT 1 EXACT A4 SHEET)
// =========================================================================
export const SAMPLE_CV_1P_EN: CVData = {
  ...SAMPLE_CV_EN,
  careerObjective:
    'Finance & business graduate (MBA, University of Dhaka) skilled in credit appraisal, financial modeling, and Excel/Power BI reporting, seeking a high-impact analyst role in Bangladesh.',
  education: SAMPLE_CV_EN.education.slice(0, 3),
  experience: [
    {
      ...SAMPLE_CV_EN.experience[0],
      bullets:
        'Analyze SME and corporate credit proposals and financial statements per Bangladesh Bank guidelines.\nBuild monthly portfolio risk dashboards in Excel & Power BI, cutting turnaround time by 22%.',
    },
    {
      ...SAMPLE_CV_EN.experience[1],
      bullets:
        'Analyzed microfinance repayment trends across 14 districts and prepared donor compliance reports.',
    },
  ],
  technicalSkills: 'Financial Modeling, Credit Appraisal, Ratio Analysis, Budgeting, BB Reporting',
  softwareTools: 'MS Excel (Pivot, XLOOKUP), Power BI, MS Word, TallyPrime, Avro & Bijoy',
  languages: 'Bangla (Native), English (Fluent — IELTS 7.5)',
  projects: SAMPLE_CV_EN.projects.slice(0, 1),
  trainings: [],
  personalInfo: {
    ...EMPTY_CV.personalInfo,
    dateOfBirth: '1999-08-14',
    bloodGroup: 'B+',
    permanentAddress: 'Sylhet Sadar, Sylhet',
  },
  references: [],
  declaration: '',
  declarationDate: '',
  signatureName: '',
};

export const SAMPLE_CV_1P_BN: CVData = {
  ...SAMPLE_CV_BN,
  careerObjective:
    'ঢাকা বিশ্ববিদ্যালয় থেকে এমবিএ (ফাইন্যান্স) সম্পন্নকারী, ক্রেডিট বিশ্লেষণ ও এক্সেল/পাওয়ার বিআই রিপোর্টিংয়ে দক্ষ তরুণ পেশাজীবী; শীর্ষস্থানীয় ব্যাংক বা কর্পোরেট প্রতিষ্ঠানে কাজ করতে আগ্রহী।',
  education: SAMPLE_CV_BN.education.slice(0, 3),
  experience: [
    {
      ...SAMPLE_CV_BN.experience[0],
      bullets:
        'বাংলাদেশ ব্যাংকের নীতিমালা অনুযায়ী এসএমই ও কর্পোরেট ঋণ প্রস্তাব এবং আর্থিক বিবরণী বিশ্লেষণ।\nএক্সেল ও পাওয়ার বিআই-এ মাসিক ঝুঁকি প্রতিবেদন তৈরি করে যাচাই সময় ২২% হ্রাস।',
    },
    {
      ...SAMPLE_CV_BN.experience[1],
      bullets: '১৪টি জেলার ক্ষুদ্রঋণ বিশ্লেষণ ও ত্রৈমাসিক দাতা প্রতিবেদন প্রস্তুতিতে সহায়তা।',
    },
  ],
  technicalSkills: 'আর্থিক বিশ্লেষণ, ক্রেডিট অ্যাপ্রেইজাল, বাজেট প্রণয়ন ও ব্যাংকিং রিপোর্টিং',
  softwareTools: 'এমএস এক্সেল, পাওয়ার বিআই, এমএস ওয়ার্ড, বিজয় ও অভ্র বাংলা টাইপিং',
  languages: 'বাংলা (মাতৃভাষা), ইংরেজি (পেশাগত মানের দক্ষতা)',
  projects: SAMPLE_CV_BN.projects.slice(0, 1),
  trainings: [],
  personalInfo: {
    ...EMPTY_CV.personalInfo,
    dateOfBirth: '1999-08-14',
    bloodGroup: 'বি পজিটিভ (B+)',
    permanentAddress: 'সিলেট সদর, সিলেট',
  },
  references: [],
  declaration: '',
  declarationDate: '',
  signatureName: '',
};

export const SAMPLE_BIODATA_1P_EN: BiodataData = {
  ...SAMPLE_BIODATA_EN,
  complexion: '',
  weight: '',
  nationality: '',
  lifestylePractice: '',
  income: '',
  education: SAMPLE_BIODATA_EN.education.slice(0, 3),
  siblings: [
    {
      id: 'sib-1p-1',
      relation: 'Elder Sister (1)',
      details: 'Married — Assistant Professor (Govt. College)',
    },
    {
      id: 'sib-1p-2',
      relation: 'Younger Brother (1)',
      details: 'Unmarried — BBA Student, North South University',
    },
  ],
  extendedFamilyNote: '',
  familyBackgroundNote: '',
  permanentVillage: '',
  permanentUpazila: '',
  aboutMe: '',
  hobbies: '',
  expectedHeight: `5' 2" – 5' 6"`,
  expectedProfession: '',
  expectedLocation: '',
  expectedQualities:
    'Well-mannered, practicing religious values, respectful toward elders, from an educated family.',
};

export const SAMPLE_BIODATA_1P_BN: BiodataData = {
  ...SAMPLE_BIODATA_BN,
  complexion: '',
  weight: '',
  nationality: '',
  lifestylePractice: '',
  income: '',
  education: SAMPLE_BIODATA_BN.education.slice(0, 3),
  siblings: [
    {
      id: 'sib-1p-bn-1',
      relation: 'বড় বোন (১ জন)',
      details: 'বিবাহিত — সহকারী অধ্যাপক (সরকারি কলেজ)',
    },
    {
      id: 'sib-1p-bn-2',
      relation: 'ছোট ভাই (১ জন)',
      details: 'অবিবাহিত — বিবিএ অধ্যয়নরত, নর্থ সাউথ বিশ্ববিদ্যালয়',
    },
  ],
  extendedFamilyNote: '',
  familyBackgroundNote: '',
  permanentVillage: '',
  permanentUpazila: '',
  aboutMe: '',
  hobbies: '',
  expectedHeight: '৫ ফুট ২ ইঞ্চি – ৫ ফুট ৬ ইঞ্চি',
  expectedProfession: '',
  expectedLocation: '',
  expectedQualities: 'ধর্মপরায়ণ, নম্র, শিক্ষিত ও পারিবারিক মূল্যবোধের প্রতি শ্রদ্ধাশীল।',
};

