import { colleges } from "./colleges";
import { englishAlternativesBySlug } from "./english-alternatives";
import { omptSummary } from "./ompt";
import type { EnglishAlternatives } from "./english-alternatives";

/**
 * "Last researched" shown across the site.
 *
 * Kept as the editorial baseline for the guide as a whole, but three
 * institutions have since been re-checked against their own sources, so the
 * newest date in the dataset is the honest headline. Both are exported: pages
 * that make a per-institution claim should use the institution's own
 * `verifiedOn`, and the site-wide label uses `LAST_RESEARCHED_ON`.
 */
export const VERIFIED_ON = "17 November 2026";

/** Folder the editorial guide was based on. Used for the "poster" audit notes only. */
export const POSTER_BASED = true;

export const sources = {
  vuAdmissions: { label: "VU international admissions", url: "https://admissions.vu.lt/" },
  vuApply: { label: "VU application guide", url: "https://vu.lt/en/studies/bachelor-and-integrated-studies" },
  vuDocuments: { label: "VU country-specific documents", url: "https://www.vu.lt/en/required-attachments" },
  vuLanguage: { label: "VU language requirements", url: "https://www.vu.lt/en/language-skills" },
  vuBachelors: { label: "VU Bachelor's catalogue", url: "https://www.vu.lt/en/studies/bachelor-studies" },
  vuMasters: { label: "VU Master's catalogue", url: "https://www.vu.lt/en/studies/master-studies" },
  vuOMPTList: { label: "VU official list of OMPT programmes", url: "https://vu.lt/uploads/OMPT_programmes_12_1_a2e1f152a3.pdf" },
  vuSoftwareEngineering: { label: "VU MA Software Engineering (OMPT-E 70%)", url: "https://www.vu.lt/en/studies/master-studies/software-engineering-1" },
  vuMedicine: { label: "VU Medicine", url: "https://www.vu.lt/en/studies/bachelor-studies/medicine-1" },
  vuInformatics: { label: "VU MA Informatics", url: "https://www.vu.lt/en/studies/master-studies/informatics" },
  vuLaw: { label: "VU International and European Law", url: "https://www.vu.lt/en/studies/master-studies/international-and-european-law-business-law" },
  vuQuant: { label: "VU Quantitative Economics", url: "https://www.vu.lt/en/studies/bachelor-studies/quantitative-economics" },
  vuLithuanian: { label: "VU Lithuanian Studies", url: "https://apply.vu.lt/courses/course/206-lithuanian-studies" },
  vuLanguageAI: { label: "VU Language & AI Management", url: "https://www.vu.lt/en/studies/bachelor-studies/language-and-artificial-intelligence-management" },
  vuCommunication: { label: "VU International Communication", url: "https://www.vu.lt/en/studies/master-studies/international-communication" },
  vuGeology: { label: "VU Geology", url: "https://www.vu.lt/en/studies/master-studies/geology" },
  vuEnglish: { label: "VU English Studies", url: "https://www.vu.lt/en/studies/master-studies/english-studies-literature-linguistics-culture" },
  techFees: { label: "VILNIUS TECH fees 2027/28", url: "https://vilniustech.lt/en/international-students/full-time-students/tuition-and-other-fees/" },
  techApply: { label: "VILNIUS TECH application procedure", url: "https://vilniustech.lt/en/international-students/full-time-students/application-procedure/" },
  techRequirements: { label: "VILNIUS TECH entry requirements", url: "https://vilniustech.lt/en/international-students/admission-requirements/" },
  techCountry: { label: "VILNIUS TECH Bangladesh requirements", url: "https://vilniustech.lt/en/international-students/full-time-students/country-specific-requirements/" },
  techProgrammes: { label: "VILNIUS TECH 2027/28 programmes", url: "https://vilniustech.lt/en/international-students/full-time-students/" },
  techSoftware: { label: "VILNIUS TECH Software Engineering", url: "https://vilniustech.lt/en/study-programme/software-engineering-17046-u-454/" },
  techScholarships: { label: "VILNIUS TECH scholarships", url: "https://vilniustech.lt/en/international-students/full-time-students/scholarships/" },
  kuApply: { label: "KU international application procedure", url: "https://www.ku.lt/en/studies-admission/admission/application-procedure/application-procedure-for-degree-students-and-recognition-of-previous-education" },
  kuInformatics: { label: "KU Informatics", url: "https://www.ku.lt/en/bachelors-degree/fall-intake/informatics" },
  kuManagement: { label: "KU Management", url: "https://shmf.ku.lt/en/bachelors-degree/fall-intake/management-1" },
  kuHealth: { label: "KU Health Care Management", url: "https://www.ku.lt/en/masters-degree/fall-intake-1/health-care-management" },
  kuProduction: { label: "KU Production Engineering", url: "https://www.ku.lt/en/masters-degree/fall-intake-1/production-engineering" },
  kuProgrammes: { label: "KU study programme directory", url: "https://www.ku.lt/en/studies-admission" },
  kuScholarships: { label: "KU scholarships", url: "https://www.ku.lt/en/studies-admission/scholarships-grants" },
  lsuApply: { label: "LSU admission requirements 2026–27", url: "https://www.lsu.lt/en/admission/admission-degree-students/general-admission-requirements/" },
  lsuCountry: { label: "LSU Bangladesh document requirements", url: "https://www.lsu.lt/en/admission/admission-degree-students/general-admission-requirements/country-specific-requirements-for-educational-documents/" },
  lsuFees: { label: "LSU current tuition table", url: "https://www.lsu.lt/en/admission/admission-degree-students/tuition-fees/" },
  lsuProgrammes: { label: "LSU study programmes", url: "https://www.lsu.lt/en/studies/study-programmes/" },
  lsuPhysio: { label: "LSU Physiotherapy", url: "https://www.lsu.lt/en/studies/study-programmes/undergraduate-bachelors-degree-studies/bachelors-degree-physiotherapy/" },
  lsuAdapted: { label: "LSU Adapted Physical Activity", url: "https://www.lsu.lt/en/studies/study-programmes/masters-degree-studies/masters-degree-adapted-physical-activity/" },
  ismApply: { label: "ISM admissions 2027", url: "https://www.ism.lt/en/admission/" },
  ismBangladesh: { label: "ISM Bangladesh Bachelor's entry", url: "https://www.ism.lt/en/admission/admission-to-bachelor-studies/" },
  ismMasterEntry: { label: "ISM Master's country requirements", url: "https://www.ism.lt/en/admission/admission-to-master-studies/" },
  ismBachelors: { label: "ISM Bachelor's programmes", url: "https://www.ism.lt/en/bachelor-studies/" },
  ismMasters: { label: "ISM Master's programmes", url: "https://www.ism.lt/en/master-studies/" },
  ismEconomics: { label: "ISM Economics and Politics", url: "https://www.ism.lt/en/bachelor-studies/economics-and-politics/" },
  ismEntrepreneurship: { label: "ISM Entrepreneurship and Innovation", url: "https://www.ism.lt/en/bachelor-studies/entrepreneurship-and-innovation/" },
  ismInnovation: { label: "ISM Innovation and Technology Management", url: "https://www.ism.lt/en/master-studies/innovation-and-technology-management/" },
  ismMarketing: { label: "ISM International Marketing and Management", url: "https://www.ism.lt/en/master-studies/international-marketing-and-management/" },
  ismScholarship: { label: "ISM Master's scholarship", url: "https://www.ism.lt/en/financing/ism-scholarship-msc/" },
  vmuApply: { label: "VMU admissions 2027/28", url: "https://www.vdu.lt/en/studies/degree-studies/" },
  vmuCountry: { label: "VMU Bangladesh documents", url: "https://www.vdu.lt/en/studies/qualification-recognition/country-specific-and-requirements/" },
  vmuFees: { label: "VMU tuition 2027/28", url: "https://www.vdu.lt/en/studies/degree-studies/tuition-fees/" },
  vmuOMPT: { label: "VMU OMPT programme chart 2027", url: "https://www.vdu.lt/wp-content/uploads/2026/10/OMPT-Test_2027.pdf" },
  vmuProgrammes: { label: "VMU official programme catalogue", url: "https://vytautasmagnus.dreamapply.com/courses/search" },
  vmuFaq: { label: "VMU admission FAQ — accepted English certificates", url: "https://www.vdu.lt/en/studies/degree-studies/faq/" },
  lccProgrammes: { label: "LCC current BA programmes", url: "https://lcc.lt/apply-now/" },
  lccAdmission: { label: "LCC BA admission requirements", url: "https://lcc.lt/ba-international-business-administration" },
  lccTuition: { label: "LCC tuition and financial aid", url: "https://lcc.lt/tuition-and-fees" },
  lccCountry: { label: "LCC Bangladesh recognition guide", url: "https://lcc.lt/assets/qr_country-specific-requirements-2024-1734510790.pdf" },
  lccTESOL: { label: "LCC MA TESOL", url: "https://lcc.lt/ma-tesol" },
  lccEnglish: { label: "LCC English preparation policy", url: "https://www.lcc.lt/prime" },
  vdaPortal: { label: "VDA official application catalogue", url: "https://apply.vda.lt/courses/search" },
  vdaMasters: { label: "VDA international MA admissions", url: "https://www.vda.lt/en/admission/postgraduate-ma" },
  vdaFees: { label: "VDA fees 2026/27", url: "https://www.vda.lt/en/admission/tuition-fees" },
  vdaHow: { label: "VDA entrance exam process", url: "https://www.vda.lt/en/admission/how-to-apply" },
  vdaAnimation: { label: "VDA BA Animation", url: "https://apply.vda.lt/courses/course/89-ba-animation-full-degree" },
  vdaDesign: { label: "VDA BA Design", url: "https://apply.vda.lt/courses/course/32-ba-design-full-degree" },
  vdaPainting: { label: "VDA MA Painting", url: "https://apply.vda.lt/courses/course/39-ma-painting-full-degree" },
  vdaRecognition: { label: "VDA foreign qualification recognition", url: "https://www.vda.lt/en/admission/recognition" },
  alytus: { label: "Kauno kolegija on Alytus merger", url: "https://www.kaunokolegija.lt/en/strategy/" },
  lcss: { label: "LCSS institutional profile", url: "https://lcss.lt/en/about-lcss/" },
  // Kaunas University of Technology (KTU)
  ktuHome: { label: "KTU official site", url: "https://en.ktu.edu/" },
  ktuAdmissions: { label: "KTU admissions portal", url: "https://admissions.ktu.edu/" },
  ktuApply: { label: "KTU online application (apply.ktu.edu)", url: "https://apply.ktu.edu/" },
  ktuNews2027: { label: "KTU opens admissions for international students 2027", url: "https://admissions.ktu.edu/news/ktu-opens-admissions-for-international-students-2027/" },
  ktuBachelor: { label: "KTU Bachelor's admission & fees", url: "https://admissions.ktu.edu/bachelor/" },
  ktuMaster: { label: "KTU Master's admission & fees", url: "https://admissions.ktu.edu/master/" },
  ktuRecognition: { label: "KTU academic recognition & OMPT rules", url: "https://admissions.ktu.edu/academic-recognition/" },
  ktuProgrammesB: { label: "KTU Bachelor's programme catalogue", url: "https://admissions.ktu.edu/programmes/b/" },
  ktuProgrammesM: { label: "KTU Master's programme catalogue", url: "https://admissions.ktu.edu/programmes/m/" },
  ktuRules2026: { label: "KTU 2026 Admission Rules (EN, PDF)", url: "https://admissions.ktu.edu/wp-content/uploads/sites/299/2026/06/Renewed-STUDENTU-PRIEMIMO-2026-M.-TAISYKLES_lyginamoji-versija_pakeitimas-2026-05-12_EN.pdf" },
  ktuAI: { label: "KTU BSc Artificial Intelligence", url: "https://apply.ktu.edu/courses/course/189-bsc-artificial-intelligence" },
  ktuInformatics: { label: "KTU BSc Informatics", url: "https://apply.ktu.edu/courses/course/18-bsc-informatics" },
  ktuBusinessDigital: { label: "KTU BSc Business Digitalization Management", url: "https://apply.ktu.edu/courses/course/190-bsc-business-digitalization-management" },
  ktuMechatronics: { label: "KTU BSc Mechatronics", url: "https://apply.ktu.edu/courses/course/54-bsc-mechatronics" },
  ktuMScAI: { label: "KTU MSc Artificial Intelligence in Computer Science", url: "https://apply.ktu.edu/courses/course/19-msc-artificial-intelligence-computer-science" },
  ktuMScAccounting: { label: "KTU MSc Accounting and Auditing", url: "https://apply.ktu.edu/courses/course/59-msc-accounting-and-auditing" },
  // Mykolas Romeris University (MRU)
  mruHome: { label: "MRU official site", url: "https://www.mruni.eu/en/" },
  mruAdmission: { label: "MRU admission information & 2027–28 deadlines", url: "https://www.mruni.eu/en/admission_procedure/" },
  mruCountry: { label: "MRU Bangladesh country-specific requirements", url: "https://www.mruni.eu/en/admission_procedure/country-specific-requirements/" },
  mruApply: { label: "MRU online application (apply.mruni.eu)", url: "https://apply.mruni.eu/" },
  mruRules2026: { label: "MRU Rules of Admission 2026 (PDF)", url: "https://www.mruni.eu/wp-content/uploads/2025/12/Rules-of-Admission-2026.pdf" },
  mruOMPT: { label: "MRU OMPT requirements (PDF)", url: "https://www.mruni.eu/wp-content/uploads/2026/11/OMP_requirements_MRU_2026.pdf" },
  mruPsych: { label: "MRU BSc Psychology", url: "https://www.mruni.eu/en/study_program/psychology/" },
  mruMarketing: { label: "MRU BSc Communication and Digital Marketing", url: "https://www.mruni.eu/en/study_program/communication-and-digital-marketing/" },
  mruLawSecurity: { label: "MRU BSc Law and Global Security", url: "https://www.mruni.eu/en/study_program/law-and-global-security-2/" },
  mruESP: { label: "MRU BSc English for Specific Purposes & Second Foreign Language", url: "https://www.mruni.eu/en/study_program/english-for-specific-purposes-and-the-second-foreign-language/" },
  mruEUlaw: { label: "MRU MA European Union Law and Governance", url: "https://www.mruni.eu/en/study_program/european-union-law-and-governance/" },
  mruLawTech: { label: "MRU MA Law, Technology and Business", url: "https://www.mruni.eu/en/study_program/law-technology-and-business/" },
  mruBizEcon: { label: "MRU MA Business Economics and Sustainable Development", url: "https://www.mruni.eu/en/study_program/business-economics-and-sustainable-development/" },
  mruFunding: { label: "MRU funding and scholarships", url: "https://www.mruni.eu/en/funding-and-scholarships/" },
  // Kazimieras Simonavičius University (KSU)
  ksuHome: { label: "KSU official site", url: "https://ksu.lt/en/" },
  ksuAdmission2027: { label: "KSU Admission 2027", url: "https://ksu.lt/en/admission-2027/" },
  ksuApply: { label: "KSU international application portal (apply.ksu.lt)", url: "https://apply.ksu.lt/en_GB/" },
  ksuCatalogue: { label: "KSU 2027/28 programme catalogue", url: "https://apply.ksu.lt/en_GB/courses/search" },
  ksuBA: { label: "KSU BA Business Management", url: "https://apply.ksu.lt/en_GB/courses/course/34-ba-business-management" },
  ksuAviation: { label: "KSU BA Aviation Management", url: "https://apply.ksu.lt/en_GB/courses/course/32-ba-aviation-management" },
  ksuComm: { label: "KSU BA Communication and Digital Media", url: "https://apply.ksu.lt/en_GB/courses/course/45-ba-communication-and-digital-media" },
  ksuFashion: { label: "KSU BA Fashion Business and Communication", url: "https://apply.ksu.lt/en_GB/courses/course/18-ba-fashion-business-and-communication" },
  ksuFilm: { label: "KSU BA Film Business Management", url: "https://apply.ksu.lt/en_GB/courses/course/44-ba-film-business-management" },
  ksuMAOrg: { label: "KSU MA Organizational Innovation and Management", url: "https://apply.ksu.lt/en_GB/courses/course/36-ma-organizational-innovation-and-management" },
  ksuMAStrat: { label: "KSU MA Strategic Communication Studies", url: "https://apply.ksu.lt/en_GB/courses/course/23-ma-strategic-communication-studies" },
  ksuMAAviation: { label: "KSU MA Aviation Management", url: "https://apply.ksu.lt/en_GB/courses/course/43-ma-aviation-management" },
  ksuMAFashion: { label: "KSU MA Fashion Management", url: "https://apply.ksu.lt/en_GB/courses/course/46-ma-fashion-management" },
  ksuMBA: { label: "KSU Master of Business Administration (MBA)", url: "https://apply.ksu.lt/en_GB/courses/course/56-ma-master-business-administration-mba" },
  // Colleges
  kkApply: { label: "Kauno kolegija application", url: "https://kaunokolegija.lt/english/application/" },
  kkRules: { label: "KK admission procedure PDF", url: "https://kaunokolegija.lt/english/wp-content/uploads/sites/13/2025/12/PROCEDURE-FOR-THE-ADMISSION-OF-PERSONS-EDUCATED-ABROAD-TO-ENGLISH-TAUGHT-STUDY-PROGRAMMES-IN-2026.pdf" },
  kkCountry: { label: "KK country-specific requirements", url: "https://kaunokolegija.lt/english/country-specific-requirements/" },
  kkFees: { label: "KK fee schedule", url: "https://kaunokolegija.lt/stojantiesiems/kaina-formos-ir-finansavimas/" },
  kkProgrammes: { label: "KK Tourism and Hotel Management", url: "https://kaunokolegija.lt/english/study-programmes/tourism-and-hotel-management/" },
  kkFashion: { label: "KK Fashion Design", url: "https://apply.kaunokolegija.lt/courses/course/26-fashion-design" },
  kkAlytusProgramme: { label: "KK Organizational Management · Alytus", url: "https://kaunokolegija.lt/english/study-programmes/organizational-management/" },
  alytusMerger: { label: "Alytus faculty merger", url: "https://alytus.kaunokolegija.lt/en/" },
  ltvkEnrol: { label: "LBC enrolment", url: "https://ltvk.lt/en/for-applicants/enrolment/" },
  ltvkRules: { label: "LBC international enrolment rules PDF", url: "https://ltvk.lt/wp-content/uploads/2025/07/Enrolment-Rules-for-International-Students-2025-final.pdf" },
  ltvkApply: { label: "LBC application catalogue", url: "https://apply.ltvk.lt/courses/browse" },
  ltvkInformatics: { label: "LBC Applied Informatics", url: "https://ltvk.lt/en/applied-informatics-and-programming" },
  ltvkTourism: { label: "LBC Tourism and Entertainment", url: "https://ltvk.lt/en/tourism-and-entertainment-business-industry" },
  ltvkTopup: { label: "LBC graduate top-up", url: "https://ltvk.lt/en/for-applicants/enrolment/studies-for-college-of-business-administration-graduates/" },
  ltvkErasmus: { label: "LBC Erasmus+ calendar", url: "https://ltvk.lt/en/internationalization-and-projects/erasmus/erasmus-opportunities/" },
  utenApply: { label: "Utenos kolegija how to apply", url: "https://www.utenos-kolegija.lt/en/international-students/admission/how-to-apply" },
  utenSteps: { label: "Utenos kolegija admission steps", url: "https://www.utenos-kolegija.lt/en/international-students/admission/admission-steps" },
  utenAdmission: { label: "Utenos kolegija admission", url: "https://www.utenos-kolegija.lt/en/international-students/admission" },
  utenFees: { label: "Utenos kolegija 2027 tuition", url: "https://www.utenos-kolegija.lt/en/international-students/admission/tuition-fees" },
  utenRules: { label: "Utenos kolegija admission rules PDF", url: "https://www.utenos-kolegija.lt/upload/file_manager/Kolegija/Dokumentai/2021/ADMISSION%20PROCEDURE%20OF%20INTERNATIONAL%20STUDENTS.pdf" },
  smkFees: { label: "SMK tuition and requirements", url: "https://smk.lt/en/tuition-fee-requirements/" },
  smkProgrammes: { label: "SMK study programmes", url: "https://smk.lt/en/study-programmes/" },
  smkStudyHere: { label: "SMK study here", url: "https://www.smk.lt/en/study-here/" },
  smkFoundation: { label: "SMK English Foundation", url: "https://smk.lt/en/study-programmes/english-foundation/" },
  vbcApply: { label: "VBC application steps", url: "https://www.kolegija.lt/en/application-steps-for-international-students/" },
  vbcPortal: { label: "VBC programme catalogue", url: "https://apply.kolegija.lt/courses/browse" },
  vbcEbusiness: { label: "VBC International E-Business", url: "https://www.kolegija.lt/en/studiju-programos/digital-business/" },
  vbcWellness: { label: "VBC Wellness and Sports Business", url: "https://www.kolegija.lt/en/studiju-programos/wellness-and-sports-business/" },
  vbcAdmission2026: { label: "VBC Admission — minimum requirements", url: "https://www.kolegija.lt/en/for-applicants/admission/" },
  vbcFaq: { label: "VBC FAQ — SKVC and English route", url: "https://www.kolegija.lt/en/f-a-q/" },
  skvcCountry: { label: "SKVC country-specific recognition requirements", url: "https://www.skvc.lt/default/en/60/apply/country_specific" },
  likDegreeStudies: { label: "LIK Degree Studies — entry score and English requirements", url: "https://www.lik.tech/en/how-to-apply/degree-studies" },
  likAdmission2026: { label: "LIK 2026 admission procedure for international students (PDF)", url: "https://www.lik.tech/uploads/bcd56dc2-7ed6-4bdb-b570-17f01841ab75/2026_PROCEDURE_FOR_ADMISSION_OF_INTERNATIONAL_STUDENTS_TO_NON-STATE-_FUNDED_STUDIES_2026.pdf" },
  likApply: { label: "LIK admissions portal", url: "https://priemimas.lik.tech/index.php?lang=EN" },
  likProgrammes: { label: "LIK study programmes (Engineering)", url: "https://www.lik.tech/en" },
  svakoRules: { label: "Šiaulių valstybinė kolegija 2026 admission rules (PDF)", url: "https://svako.lt/uploads/svk-admission-rules-20260219.pdf" },
  kvkRecognition: { label: "KVK academic recognition of foreign qualifications", url: "https://www.kvk.lt/en/admission/admission/academic-recognition/" },
  vcdBangladesh: { label: "VCD admission requirements for applicants from Bangladesh", url: "https://www.vcd.lt/en/admission/bangladesh" },
  utenRules2026: { label: "Utenos kolegija admission procedure for international students (PDF)", url: "https://www.utenos-kolegija.lt/upload/file_manager/Kolegija/Dokumentai/2021/ADMISSION%20PROCEDURE%20OF%20INTERNATIONAL%20STUDENTS.pdf" },
  vbcCourseBusinessDev: { label: "VBC Business Development and Entrepreneurship (entry requirements)", url: "https://apply.kolegija.lt/courses/course/13-business-development-and-entrepreneurship" },
  vbcCourseAepp: { label: "VBC Academic English Preparatory Programme", url: "https://apply.kolegija.lt/courses/course/18-academic-english-preparatory-programme--online" },
  vcdGraphic: { label: "VCD Graphic Design", url: "https://www.vcd.lt/en/study-programmes/graphic-design" },
  vcdAdmission: { label: "VCD admission", url: "https://www.vcd.lt/en/admission" },
  vcdAgents: { label: "VCD partner information", url: "https://www.vcd.lt/en/agents" },
  vcdFashion: { label: "VCD Fashion Design", url: "https://www.vcd.lt/en/study-programmes/fashion-design" },
  vcdSoftware: { label: "VCD Software Systems Development", url: "https://www.vcd.lt/en/study-programmes/software-systems-development" },
  vcdProgramming: { label: "VCD Programming", url: "https://www.vcd.lt/en/study-programmes/programming" },
  vcdErasmus: { label: "VCD Erasmus+ calendar", url: "https://erasmusapp.eu/organisations/vilniaus-dizaino-kolegija" },
  vikoApply: { label: "VIKO how to apply", url: "https://en.viko.lt/for-students/how-to-apply/" },
  vikoFees: { label: "VIKO tuition fees", url: "https://en.viko.lt/for-students/tuition-fees/" },
  vikoAdmission: { label: "VIKO faculty admission", url: "https://en.vvf.viko.lt/studies/admission/" },
  kvkOnline: { label: "KVK online application", url: "https://www.kvk.lt/en/degree-studies/online-application/" },
  kvkAdmission: { label: "KVK admission & English requirements", url: "https://www.kvk.lt/en/admission/admission/" },
  kvkPortal: { label: "KVK programme catalogue", url: "https://apply.kvk.lt/courses/browse" },
  kvkFinance: { label: "KVK Finance", url: "https://www.kvk.lt/en/program/finance/" },
  kvkPhysio: { label: "KVK Physiotherapy", url: "https://www.kvk.lt/en/program/physiotherapy/" },
  kvkNursing: { label: "KVK General Practice Nursing", url: "https://apply.kvk.lt/courses/course/13-general-practice-nursing" },
  kvkProgramme: { label: "KVK programme information", url: "https://www.kvk.lt/en/program/general-practice-nursing/" },
  pankoApply: { label: "PANKO apply for studies", url: "https://panko.lt/en/english-apply-for-full-time-studies/" },
  pankoPayment: { label: "PANKO payment details", url: "https://panko.lt/en/english-payment-details/" },
  pankoFees: { label: "PANKO tuition fee", url: "https://panko.lt/en/english-tuition-fee/" },
  pankoRules: { label: "PANKO admission description PDF", url: "https://panko.lt/wp-content/uploads/2019/04/2019_DESCRIPTION_OF_THE_ADMISSION_PROCEDURE_FOR_FOREIGNERS_TO_PANEV%C4%96%C5%BDYS_UNIVERSITY_OF_APPLIED_SCIENCES.pdf" },
  pankoWelcome: { label: "PANKO applicant information", url: "https://panko.lt/en/for-applicants/uzbekistan/" },
  svakoAdmission: { label: "Šiauliai State College admission", url: "https://svako.lt/en/degree-studies/admission" },
  svakoPriemimas: { label: "Šiauliai State College priėmimas", url: "https://www.svako.lt/en/stojantiesiems-1/pridemimas" },
  svakoErasmus: { label: "Šiauliai State College mobility guide", url: "https://svako.lt/en/exchange-studies/erasmus-plus/guide-for-incoming-mobility" },
  ilkAdmission: { label: "Loyola College admission", url: "https://www.ilk.lt/en/information-about-admission/" },
  ilkDates: { label: "Loyola College admission dates", url: "https://www.ilk.lt/en/admission-dates/" },
  ehuAdmissions: { label: "EHU admissions overview", url: "https://en.ehuniversity.lt/admissions/" },
  ehuCalendar: { label: "EHU admission calendar", url: "https://en.ehuniversity.lt/admissions/admission-calendar/" },
  ehuBA: { label: "EHU Bachelor's admission", url: "https://en.ehuniversity.lt/admissions/bachelors-admission/" },
  ehuMA: { label: "EHU Master's admission", url: "https://en.ehuniversity.lt/admissions/masters-admission/" },
  ehuFees: { label: "EHU tuition fees", url: "https://en.ehuniversity.lt/admissions/finance-conditions/tuition-fees/" },
  ehuFinance: { label: "EHU financial conditions", url: "https://en.ehuniversity.lt/admissions/finance-conditions/" },
  ehuApply: { label: "EHU online application portal", url: "https://studijos.liemsis.lt/psc/KIOSK/EMPLOYEE/SA/c/SCC_NUR_TESTER.SCC_NUR_TESTER.GBL" },
  ehuDocuments: { label: "EHU required documents by country (Bangladesh list)", url: "https://docs.google.com/document/d/1Q4U01yVHJ3llFO5l78X81KUxT1gPYpNkL89RpyjRdd8/export?format=html" },
  ehuBAPdf: { label: "EHU institutional admission rules, first cycle 2026/27 (PDF)", url: "https://en.ehuniversity.lt/wp-content/uploads/2026/06/1-41_en_pravila-priema-va_2026-2027.pdf" },
  ehuMAPdf: { label: "EHU institutional admission rules, second cycle 2026/27 (PDF)", url: "https://en.ehuniversity.lt/wp-content/uploads/2026/06/1-41_pravila-priema-ma_2026_2027_eng.pdf" },
  ehuGrants: { label: "EHU grants and portfolio competition", url: "https://en.ehuniversity.lt/academics/grants-and-portfolio/" },
  ilkFees: { label: "Loyola College study costs", url: "https://www.ilk.lt/en/yearly-study-costs/" },
  ilkHospitality: { label: "Loyola College Hospitality Management", url: "https://www.ilk.lt/en/hospitality-management/" },
  ilkApply: { label: "Loyola College how to apply", url: "https://www.ilk.lt/en/admission-procedure/" },
  ilkRules: { label: "Loyola College admission rules PDF", url: "https://www.ilk.lt/wp-content/uploads/2026-priemimo-taisykles-LT_EN.pdf" },
  kolpingAdmission: { label: "Kolpingo kolegija admission", url: "https://www.kolpingokolegija.lt/en/admission-information/" },
  kolpingStudies: { label: "Kolpingo kolegija studies", url: "https://www.kolpingokolegija.lt/en/studies/" },
  kolpingRules: { label: "Kolpingo kolegija admission rules PDF", url: "https://www.kolpingokolegija.lt/wp-content/uploads/2026/03/PRIEMIMO-TAISYKLES-2026.pdf" },
  lcssAbout: { label: "LCSS about", url: "https://lcss.lt/en/about-lcss/" },
  lcssPhD: { label: "LCSS doctoral studies", url: "https://lcss.lt/en/doktorantura/" },
} as const;

export type SourceKey = keyof typeof sources;
export type FactStatus = "published" | "programme" | "earlier" | "unconfirmed" | "conflicting";

export type VerificationStatus =
  | "Officially confirmed"
  | "Programme specific"
  | "Previous intake / date not fixed"
  | "Awaiting confirmation"
  | "Conflicting Official Information";

export type Fact = {
  text: string;
  sources?: SourceKey[];
  status?: FactStatus;
  /** Applicable intake the fact was published for, e.g. "September 2027" or "2026/27". */
  intake?: string;
  /** Degree level the rule applies to. */
  level?: "Bachelor" | "Master" | "Both";
  /** Date this individual fact was last checked against the official source. */
  verifiedOn?: string;
};

/** How a Bangladesh Diploma-in-Engineering / college-diploma background is treated at entry. */
export type DiplomaRoute = "accepted" | "conditional" | "excluded" | "unconfirmed" | "na";

export type DiplomaCgpa = {
  /** Route verdict derived from the sourced facts below — never guessed. */
  diploma: DiplomaRoute;
  /** Short wording for the comparison table's diploma column. */
  diplomaSummary: string;
  /** Short wording for the comparison table's minimum CGPA / grade column. */
  cgpaSummary: string;
  /** Sourced details — every claim traces to an official page like any other fact. */
  facts: Fact[];
};

export const diplomaRouteLabels: Record<DiplomaRoute, string> = {
  accepted: "Accepted",
  conditional: "Conditional route",
  excluded: "Not accepted",
  unconfirmed: "Awaiting confirmation",
  na: "Not applicable",
};

const fact = (text: string, sourceKeys: SourceKey[] = [], status: FactStatus = "published"): Fact => ({ text, sources: sourceKeys, status });
const pending = (text: string, sourceKeys: SourceKey[] = []): Fact => fact(`Not officially confirmed — ${text}`, sourceKeys, "unconfirmed");
const earlier = (text: string, sourceKeys: SourceKey[]): Fact => fact(text, sourceKeys, "earlier");

/** The five research states counsellors are trained to read. */
export const factStatusLabels: Record<FactStatus, VerificationStatus> = {
  published: "Officially confirmed",
  programme: "Programme specific",
  earlier: "Previous intake / date not fixed",
  unconfirmed: "Awaiting confirmation",
  // Exception kept verbatim: collapsing a genuine conflict into "Awaiting
  // confirmation" would hide a warning students need to see.
  conflicting: "Conflicting Official Information",
};

export type ResearchRank = "verified" | "partial" | "open";

/** Worst case across every section: one "earlier" or unconfirmed fact downgrades the whole profile. */
export function verificationRank(university: { facts: Record<SectionKey, Fact[]> }): ResearchRank {
  const all = Object.values(university.facts).flat();
  if (!all.length) return "open";
  if (all.some((item) => (item.status ?? "published") === "unconfirmed" || (item.status ?? "published") === "conflicting")) return "open";
  if (all.some((item) => (item.status ?? "published") === "earlier")) return "partial";
  return "verified";
}

/** Sections that still need a counsellor to re-check before quoting the profile to a student. */
export function sectionsNeedingUpdate(university: { facts: Record<SectionKey, Fact[]> }) {
  return researchSections
    .filter((section) => university.facts[section.key].some((item) => (item.status ?? "published") !== "published"))
    .map((section) => section.key);
}

export function getResearchFreshness(university: { verifiedOn?: string }) {
  return university.verifiedOn ?? VERIFIED_ON;
}

export const researchSections = [
  { key: "fee", title: "Application Fee" },
  { key: "opening", title: "Application Start Date" },
  { key: "deadline", title: "Application Deadline" },
  { key: "academic", title: "Academic Requirements" },
  { key: "english", title: "English Language Requirements" },
  { key: "tuition", title: "Tuition Fees" },
  { key: "programmes", title: "Available Programs / Subjects" },
  { key: "ompt", title: "OMPT Test Requirement" },
] as const;

export type SectionKey = (typeof researchSections)[number]["key"];
export type Programme = {
  name: string;
  level: "Bachelor" | "Master" | "Integrated";
  duration: string;
  language: string;
  intake: string;
  tuition: string;
  source: SourceKey;
};
export type University = {
  slug: string;
  name: string;
  abbreviation: string;
  city: string;
  accent: string;
  initial: string;
  area: string;
  description: string;
  status: "dates" | "partial" | "waiting" | "none";
  category?: "university" | "college";
  /** Date this individual profile was last checked against official sources. Falls back to VERIFIED_ON. */
  verifiedOn?: string;
  feeSummary: string;
  deadlineSummary: string;
  /** Diploma-background treatment and published minimum CGPA, with sourced detail. */
  diplomaCgpa: DiplomaCgpa;
  facts: Record<SectionKey, Fact[]>;
  featuredProgrammes: Programme[];
  eligibility: string;
  bestFor: string[];
  importantNotes: Fact[];
  officialLinks: SourceKey[];
};

export const universities: University[] = [
  {
    slug: "vilnius-university", name: "Vilnius University", abbreviation: "VU", city: "Vilnius", accent: "#24486f", initial: "VU", area: "Research · Humanities · Sciences", status: "dates",
    description: "Lithuania's historic research university, with a broad English-taught catalogue and a detailed country-specific policy for Bangladesh.",
    feeSummary: "€100", deadlineSummary: "1 May 2027",
    facts: {
      fee: [
        fact("€100 per application, covering up to three programme choices. Pay the invoice through Flywire after adding programmes; non-refundable.", ["vuApply"]),
      ],
      opening: [
        fact("Autumn 2027/28 international applications open on 1 December 2026. One international intake per academic year; studies begin 1 September 2027.", ["vuAdmissions", "vuApply"]),
      ],
      deadline: [
        fact("1 May 2027 for non-EU/EFTA applicants, including the standard Bangladesh route.", ["vuAdmissions"]),
        fact("1 July 2027 for EU/EFTA citizens and eligible non-EU/EFTA applicants with an unused 90-day visa-free stay.", ["vuAdmissions"]),
        pending("a separate general early/priority deadline is not stated on the international admissions page.", ["vuAdmissions"]),
      ],
      academic: [
        fact("Bangladesh Bachelor's: submit HSC and transcript plus SSC and transcript. Final HSC GPA must be at least 4.50 for academic programmes; final CGPA at least 3.50 for technical programmes. Alim examinations do not grant Bachelor-level access.", ["vuDocuments"]),
        fact("Bangladesh Master's: an Honours Bachelor's degree with final CGPA at least 3.00 and official transcript is required. A three-year Bachelor (Pass) degree does not grant Master's access.", ["vuDocuments"]),
        fact("Programme-specific subject requirements apply. VU states a five-year maximum gap since the most recent qualification for non-EU/EFTA applicants on its programme admission guidance.", ["vuQuant", "vuApply"]),
      ],
      english: [
        fact("Central English policy: Bachelor/Integrated IELTS Academic 6.0+, PTE Academic 52+, Duolingo 105+; Master IELTS 6.5+, PTE 59+, Duolingo 120+. The central page lists TOEFL iBT 4.0+ / 4.5+ on its current score scale; individual programme pages may specify higher scores.", ["vuLanguage"]),
        fact("A test score can be waived if English was the language of instruction in previous studies or the applicant is a native speaker; VU requires acceptable evidence, not an informal teacher statement.", ["vuLanguage"]),
      ],
      tuition: [
        fact("Published programme examples: BA Lithuanian Studies €4,437/year; BA Language and Artificial Intelligence Management €4,000/year; MA International Communication €4,690/year; MA English Studies €5,815/year. These are programme-specific published prices, not a university-wide fee.", ["vuLithuanian", "vuLanguageAI", "vuCommunication", "vuEnglish"]),
        fact("First-year annual tuition is due within 15 calendar days of an offer. For other foreign-country students, tuition refund is limited to stated cases such as visa/residence-permit refusal; the €100 application fee remains non-refundable.", ["vuApply"]),
        pending("a Bangladesh-wide scholarship or uniform additional academic charge is not published; check each programme's financing section.", ["vuBachelors", "vuMasters"]),
      ],
      programmes: [
        fact("Bachelor's, integrated and Master's programmes are listed in the official live catalogues linked below. Examples include Quantitative Economics (3 years, English), Lithuanian Studies (4 years, English), Language and Artificial Intelligence Management, International Communication and English Studies. International degree intake is autumn; verify individual programme duration, tuition and availability in its own listing.", ["vuBachelors", "vuMasters", "vuQuant", "vuLithuanian"]),
        pending("a fixed 2027/28 list copied into a static brochure would not cover every live programme; use the official Bachelor and Master catalogues for the complete current list.", ["vuBachelors", "vuMasters"]),
      ],
      ompt: [
        fact("For applicants from Bangladesh, Nepal and Pakistan, OMPT is required on the programmes that list it; it is not a single universal version. The valid certificate must accompany the relevant application.", ["vuQuant", "vuLithuanian"]),
        fact("Examples: Quantitative Economics OMPT-A ≥55%; Lithuanian Studies and Language & AI Management OMPT-C ≥55%; MA International Communication OMPT-E ≥55%; MA Geology OMPT-D ≥60%. Results are due by 1 May 2027 and at most two attempts are allowed per year.", ["vuQuant", "vuLithuanian", "vuLanguageAI", "vuCommunication", "vuGeology"]),
        fact("VU also publishes an official list of the programmes that require OMPT, with the version, pass mark and attempt limit for each. Start from that list, but do not treat it as the final word — see the next point.", ["vuOMPTList"]),
        fact("That official list is incomplete. MA Software Engineering is absent from it, yet its own programme page states that non-EU/EFTA applicants must pass OMPT-E at 70% and that the committee only invites an applicant to interview after receiving that result. A programme missing from the list is therefore not proof of an exemption — the individual programme page decides.", ["vuOMPTList", "vuSoftwareEngineering"]),
        fact("Programmes verified individually as having NO OMPT condition, on their own pages: BA Medicine, BA Dentistry, BA Nursing, BA Bioinformatics, BA Light Engineering; MA Informatics, Financial and Actuarial Mathematics, Laser Physics and Optical Technologies, Laser Technology, International and European Law, International Cybersecurity and Cyberintelligence, and the Arqus European Studies joint programme. Each publishes its requirements in full without an OMPT clause.", ["vuMedicine", "vuInformatics", "vuLaw"]),
      ],
    },
    featuredProgrammes: [
      { name: "Quantitative Economics", level: "Bachelor", duration: "3 years", language: "English", intake: "Autumn", tuition: "Check programme page", source: "vuQuant" },
      { name: "Lithuanian Studies", level: "Bachelor", duration: "4 years", language: "English", intake: "Autumn", tuition: "€4,437 / year", source: "vuLithuanian" },
      { name: "Language & AI Management", level: "Bachelor", duration: "See official page", language: "English", intake: "Autumn", tuition: "€4,000 / year", source: "vuLanguageAI" },
      { name: "International Communication", level: "Master", duration: "See official page", language: "English", intake: "Autumn", tuition: "€4,690 / year", source: "vuCommunication" },
    ],
    eligibility: "Yes, subject to VU's specific HSC/SSC or Honours-degree thresholds, document recognition, language evidence and the selected programme's OMPT rule.",
    bestFor: ["Medicine / Dentistry · no OMPT, own entrance exam", "BA Nursing, Bioinformatics, Light Engineering · no OMPT", "MA Informatics / Law · no OMPT, verified per page", "Quantitative Economics · strong maths profile"],
    importantNotes: [fact("Bangladeshi applicants should not assume they can apply on predicted HSC results: the general provisional-graduation exception explicitly excludes Bangladesh, Nepal and Pakistan.", ["vuDocuments"]), fact("Bring original educational documents and certified translations if requested; programme interviews and additional criteria may apply.", ["vuApply", "vuDocuments"])],
    diplomaCgpa: {
      diploma: "unconfirmed",
      diplomaSummary: "No published diploma route",
      cgpaSummary: "HSC GPA 4.50 \u00b7 CGPA 3.50 (technical) \u00b7 MA CGPA 3.00",
      facts: [
        fact("Bangladesh Bachelor's entry is published as an HSC-plus-SSC document route: final HSC GPA at least 4.50 for academic programmes and final CGPA at least 3.50 for technical programmes. Master's entry requires an Honours Bachelor's degree with final CGPA at least 3.00.", ["vuDocuments"]),
        pending("a Bangladesh Diploma-in-Engineering (or other vocational college diploma) equivalence is not stated on the consulted VU pages; confirm with the International Admissions Office before applying without HSC.", ["vuDocuments"]),
      ],
    },
    officialLinks: ["vuAdmissions", "vuApply", "vuDocuments", "vuLanguage", "vuOMPTList", "vuBachelors", "vuMasters"],
  },
  {
    slug: "vilnius-tech", name: "VILNIUS TECH", abbreviation: "VILNIUS TECH", city: "Vilnius", accent: "#4b7892", initial: "VT", area: "Engineering · Technology · Design", status: "partial",
    description: "A technical university with published 2027/28 non-EU fees and a specific OMPT rule for Bangladeshi Bachelor's applicants.",
    feeSummary: "€100 + €200", deadlineSummary: "2027 date pending",
    facts: {
      fee: [
        fact("€100 application fee, non-refundable. Pay by bank transfer to VILNIUS TECH or credit card on its payment site. A further €200 registration fee is due with the first tuition payment after acceptance.", ["techFees"]),
      ],
      opening: [
        fact("2027/28 English-taught programmes and tuition bands are already published; the university's full-time study route starts in September.", ["techProgrammes", "techFees"]),
        pending("the exact opening date for the September 2027 application portal is not stated on the application procedure page.", ["techApply"]),
      ],
      deadline: [
        earlier("The published application procedure lists 15 June for non-EU applicants and 1 August for EU/Ukrainian applicants, without explicitly assigning these dates to the 2027/28 cycle.", ["techApply"]),
        pending("the final Bangladesh deadline and any 2027 priority deadline should be rechecked when the new intake timetable is posted.", ["techApply"]),
      ],
      academic: [
        fact("Bangladesh Bachelor's: HSC and SSC certificates plus transcripts; minimum 60% CGPA. Entrance-score subjects include mathematics, a science/social-science subject and English. A secondary/vocational graduate must take OMPT for the maths component.", ["techCountry", "techRequirements"]),
        fact("Master's: relevant Bachelor's degree and at least 60% CGPA; the faculty may require an interview and two academic references. The stated study-gap limit is three years; relevant work evidence can support a Master's exception.", ["techRequirements"]),
      ],
      english: [
        fact("IELTS Academic 5.5 with no band below 5.5; TOEFL iBT 70; PTE Academic 48 in all four skills; Duolingo 100. Cambridge and other listed tests are also accepted.", ["techRequirements"]),
        fact("Test evidence is waived only if the applicant completed previous studies fully in English. An MOI document should demonstrate that full-study condition.", ["techRequirements"]),
      ],
      tuition: [
        fact("2027/28 non-EU annual tuition: selected business/creative Bachelor's €3,950; engineering/IT/technology Bachelor's €4,950; professional Bachelor Port and Shipping Engineering Management €3,600; other professional Bachelor's €4,380; Architecture years 1–4 €6,250.", ["techFees"]),
        fact("2027/28 non-EU annual Master's: listed business/finance/logistics programmes €5,450; other engineering/IT/technology Master's €6,450. The mandatory registration charge is €200 after acceptance.", ["techFees"]),
        fact("EU/permanent-resident bands differ (for example selected business Bachelor's €3,250 and engineering/IT Bachelor's €4,201); Bangladesh citizens ordinarily use the non-EU bands unless another qualifying status applies.", ["techFees"]),
      ],
      programmes: [
        fact("The university links separate official 2027/28 undergraduate and postgraduate English-language catalogues from its full-time studies page. Examples: Business Management, Finance Engineering, Creative Industries, Software Engineering (4 years) and International Business; check each programme listing for language, duration and September availability.", ["techProgrammes", "techSoftware", "techFees"]),
        pending("a single exhaustive programme-by-programme 2027 tuition/duration table is not supplied on the central fee page; use each official catalogue listing.", ["techProgrammes"]),
      ],
      ompt: [
        fact("Bangladeshi secondary/vocational graduates applying to university-level Bachelor's must pass the OMPT mathematics entrance exam with at least 60%; for professional Bachelor's the threshold is 50%. The score replaces the school maths grade in the entrance score.", ["techRequirements", "techCountry"]),
        pending("the university does not specify the OMPT letter version on the cited requirement page. A blanket Master's OMPT rule or exemption is not stated there; confirm with admissions.", ["techRequirements"]),
      ],
    },
    featuredProgrammes: [
      { name: "Business Management", level: "Bachelor", duration: "See official page", language: "English catalogue", intake: "September", tuition: "€3,950 / year", source: "techFees" },
      { name: "Software Engineering", level: "Bachelor", duration: "4 years", language: "English catalogue", intake: "September", tuition: "€4,950 / year band", source: "techSoftware" },
      { name: "Architecture", level: "Integrated", duration: "5 years", language: "Check programme", intake: "September", tuition: "€6,250 / year (years 1–4)", source: "techFees" },
      { name: "International Business", level: "Master", duration: "See official page", language: "English catalogue", intake: "September", tuition: "€5,450 / year", source: "techFees" },
    ],
    eligibility: "Yes. HSC/SSC holders are explicitly covered; Bachelor's applicants from Bangladesh need the specified OMPT result and must meet grades, English and document rules.",
    bestFor: ["Software Engineering · maths-ready science applicants", "Business Management · business applicants", "International Business · relevant Bachelor's graduates"],
    importantNotes: [fact("Architecture has a separate entrance test. Non-EU first-year students receive a tuition invoice before the residence-permit process.", ["techRequirements", "techFees"]), fact("For the TRP application the sponsor must provide a foreign-bank certificate and a notarised letter of guarantee evidencing at least €8,077 per year.", ["techApply"]), earlier("The scholarship page located in this check describes 2026/27 awards; do not treat it as a confirmed Bangladesh scholarship for 2027/28.", ["techScholarships"])],
    diplomaCgpa: {
      diploma: "conditional",
      diplomaSummary: "Vocational graduates \u00b7 OMPT route",
      cgpaSummary: "60% CGPA (Bachelor & Master)",
      facts: [
        fact("Bangladesh Bachelor's entry needs HSC and SSC certificates plus transcripts with a minimum 60% CGPA. The published country requirements explicitly contemplate secondary/vocational graduates: they must take OMPT for the maths component of the entrance score.", ["techCountry", "techRequirements"]),
        fact("Master's entry needs a relevant Bachelor's degree and at least 60% CGPA; the stated study-gap limit is three years.", ["techRequirements"]),
      ],
    },
    officialLinks: ["techApply", "techRequirements", "techCountry", "techFees", "techProgrammes"],
  },
  {
    slug: "klaipeda-university", name: "Klaipėda University", abbreviation: "KU", city: "Klaipėda", accent: "#287c85", initial: "KU", area: "Marine · Health · Business", status: "partial",
    description: "A coastal university with English-taught degrees and unusually specific additional academic rules for applicants educated in Bangladesh.",
    feeSummary: "€180", deadlineSummary: "15 May · year pending",
    facts: {
      fee: [
        fact("€180 for Bangladesh and other non-EU applicants; €75 for EU and Eastern Partnership citizens. Non-refundable. Bachelor and Master applications are separate and each requires its own fee. A €100 reapplication fee applies to non-EU applicants whose documents were assessed in an earlier round and who submit only updated documents for reassessment.", ["kuApply"]),
        pending("a specific card, bank or portal payment method is not stated in the published application instructions.", ["kuApply"]),
      ],
      opening: [
        earlier("The university's published rolling schedule opens autumn applications on 1 January and spring applications on 1 September. The central procedure does not expressly label the next autumn round as September 2027.", ["kuApply"]),
      ],
      deadline: [
        fact("Current published schedule: autumn intake — 1 January to 15 May for applicants from all other countries (Bangladesh included) and 1 January to 30 June for the EU, Eastern Partnership, Kazakhstan, Turkey and Morocco group; spring intake — 1 September to 1 November for all countries.", ["kuApply"]),
        pending("the year printed against these dates: confirm the autumn round applies to September 2027 entry before paying.", ["kuApply"]),
      ],
      academic: [
        fact("The current KU procedure states a general CGPA above 60% and a Bangladesh-specific minimum of 70% (HSC GPA at least 3.50 out of 5.00) for Bachelor's and Master's applicants, measured under the university's recognition process.", ["kuApply"]),
        fact("Bangladesh Bachelor's applicants must additionally show at least half a year of university transcript. Master's applicants need a Bachelor's final thesis, prior internship and at least four years of previous Bachelor-level study. KU states that only final diplomas, not provisional diplomas, are accepted.", ["kuApply"]),
      ],
      english: [
        fact("The published procedure now prints these thresholds as IELTS >5.5, TOEFL >75, PTE >59 and Password Skills Plus >5.5 — Duolingo is no longer listed there; programme pages may also request CEFR B2.", ["kuApply", "kuHealth"]),
        fact("The procedure exempts native English speakers. It does not establish a general Bangladeshi MOI-only waiver.", ["kuApply"]),
      ],
      tuition: [
        earlier("Currently displayed programme prices (academic year and fee period not clearly stated on the programme pages): BA Management €3,250; BA Informatics €4,201; MA Health Care Management €4,690; MA Production Engineering €5,641. These pages do not establish 2027/28 validity.", ["kuManagement", "kuInformatics", "kuHealth", "kuProduction"]),
        pending("mandatory additional academic fees and 2027/28 fee confirmation are not given as one consolidated schedule.", ["kuProgrammes"]),
        fact("KU's specified 100% Bachelor scholarship is for Eastern Partnership/Kazakhstan citizenship; it is not a confirmed Bangladesh award.", ["kuScholarships"]),
      ],
      programmes: [
        fact("Official English-taught programme pages include BA Informatics (4 years, autumn), BA Management (3.5 years, autumn/spring), MA Health Care Management (2 years, autumn/spring) and MA Production Engineering (2 years, autumn). Browse the live Bachelor's and Master's directories for the full currently offered list.", ["kuInformatics", "kuManagement", "kuHealth", "kuProduction", "kuProgrammes"]),
        pending("the exact 2027/28 programme-by-programme list, including any changes of language or intake, is not labelled on the consulted catalogue pages.", ["kuProgrammes"]),
      ],
      ompt: [
        fact("The current international application procedure requires applicants educated in Bangladesh, Pakistan or Nepal to submit a document confirming a score of at least 55% on the Online Mathematics Placement Test (OMPT-A). KU states it introduced the requirement after identifying significant differences in applicants' mathematical knowledge and skills; no other version and no exemption are published on that page.", ["kuApply"]),
      ],
    },
    featuredProgrammes: [
      { name: "Informatics", level: "Bachelor", duration: "4 years", language: "English", intake: "Autumn", tuition: "€4,201 · period to confirm", source: "kuInformatics" },
      { name: "Management", level: "Bachelor", duration: "3.5 years", language: "English", intake: "Autumn / Spring", tuition: "€3,250 · period to confirm", source: "kuManagement" },
      { name: "Health Care Management", level: "Master", duration: "2 years", language: "English", intake: "Autumn / Spring", tuition: "€4,690 · period to confirm", source: "kuHealth" },
      { name: "Production Engineering", level: "Master", duration: "2 years", language: "English", intake: "Autumn", tuition: "€5,641 · period to confirm", source: "kuProduction" },
    ],
    eligibility: "Potentially yes, but three filters matter: an OMPT-A score of at least 55% for Bangladeshi applicants, the extra half-year university transcript for Bachelor's, and four-year degree/thesis/internship conditions for Master's.",
    bestFor: ["Informatics · after meeting KU's extra transcript rule", "Management · suitable business background", "Health Care Management · relevant four-year graduates"],
    importantNotes: [fact("KU says it sends official acceptance only from @ku.lt or DreamApply, not via WhatsApp or Viber. Autumn TRP biometric submission has a published 18 July deadline.", ["kuApply"]), fact("The older web.ku.lt mirror and current www.ku.lt page differ on the Bangladesh GPA formulation; use the current www.ku.lt instructions and reconfirm the evaluation of 70% with KU.", ["kuApply"]), fact("KU states that the tuition fee is fully refunded in case of visa rejection.", ["kuApply"])],
    diplomaCgpa: {
      diploma: "unconfirmed",
      diplomaSummary: "No published diploma route",
      cgpaSummary: "70% Bangladesh \u00b7 60% general",
      facts: [
        fact("The current KU procedure states a general CGPA above 60% and a Bangladesh-specific minimum of 70% for Bachelor's and Master's applicants under the university's recognition process. Only final diplomas, not provisional diplomas, are accepted as documents.", ["kuApply"]),
        pending("a Diploma-in-Engineering equivalence for Bangladesh applicants is not published. KU additionally asks Bachelor's applicants for at least half a year of university transcript, which diploma holders should discuss with KU directly.", ["kuApply"]),
      ],
    },
    officialLinks: ["kuApply", "kuProgrammes", "kuInformatics", "kuHealth", "kuScholarships"],
  },
  {
    slug: "lithuanian-sports-university", name: "Lithuanian Sports University", abbreviation: "LSU", city: "Kaunas", accent: "#6b8b61", initial: "LS", area: "Sport · Physiotherapy · Health", status: "dates",
    description: "A specialist sport and health university with published 2027 application windows and a separate assessment for Bangladeshi Bachelor's applicants.",
    feeSummary: "€200", deadlineSummary: "1 May 2027",
    facts: {
      fee: [
        fact("The current general degree-admissions page states a €200 non-refundable application fee for all applicants. LSU's separate older fee page differs for EU citizens, so EU applicants should confirm their category directly; Bangladesh applicants should budget €200.", ["lsuApply"]),
        pending("the exact online payment mechanism for the application fee is not specified in the consulted general requirements.", ["lsuApply"]),
      ],
      opening: [
        fact("For the 2026–27 application window leading to autumn 2027 studies, online submissions open 3 November 2026. Standard programmes and candidates needing double legalisation/IMPAS have separate tracks.", ["lsuApply"]),
      ],
      deadline: [
        fact("Standard programmes: 1 May 2027. Candidates needing double legalisation or applying to IMPAS: 1 April 2027. LSU also lists later windows for additional academic-recognition documents.", ["lsuApply"]),
        pending("a different EU/non-EU degree deadline is not stated on the published current table.", ["lsuApply"]),
      ],
      academic: [
        fact("General minimum: CGPA at least 65% and no subject below 60% on the official transcript scale; recognised secondary qualification for Bachelor and relevant degree for Master.", ["lsuApply"]),
        fact("Bangladesh Bachelor's: SSC/HSC certificates and transcripts attested by Bangladesh's Ministry of Foreign Affairs and Ministry of Education, plus an LSU-organised knowledge and ability assessment test. Master's additionally requires attested Bachelor diploma/transcript and official university-to-LSU transcript delivery.", ["lsuCountry"]),
        pending("a general study-gap maximum for Bangladesh is not stated on the reviewed degree admissions page.", ["lsuApply"]),
      ],
      english: [
        fact("IELTS Academic 5.5+, TOEFL iBT (0–120) 46–59 as listed, PTE Academic 50+, Duolingo 90+, Cambridge 160+ or LanguageCert IESOL B2.", ["lsuApply"]),
        fact("An English-medium prior education/MOI alone is not an automatic waiver: LSU says those applicants must still provide Duolingo 90+. The stated test exemption is for native English speakers or a country where English is the only official language.", ["lsuApply"]),
      ],
      tuition: [
        earlier("Current official fee table (it does not label an academic year): Bachelor's Exercise, Nutrition & Stress Management €4,411; Physiotherapy €4,576; Sport Coaching €5,676; Sports & Tourism Management €3,630. Master's range from €2,950 (Basketball Coaching) to €4,490 (Tourism & Sports Management), with the other listed Master's at €3,490.", ["lsuFees"]),
        fact("Non-EU students must pay at least one full year before LSU issues TRP documents. A €1,000 non-refundable deposit is deducted from tuition; bank transfer fees are borne by the student.", ["lsuApply"]),
        pending("the current tuition table does not expressly label these figures as 2027/28 rates; confirm the invoice for the selected programme.", ["lsuFees"]),
      ],
      programmes: [
        fact("LSU's published fee table lists four Bachelor's programmes (Exercise, Nutrition and Stress Management; Physiotherapy; Sport Coaching; Sports and Tourism Management) and seven Master's programmes (Adapted Physical Activity; International Basketball Coaching and Management; International Master in Performance Analysis of Sport; Physical Activity and Public Health; Advanced Practice Physiotherapy; Tourism and Sports Management; Sports Physiology). Programme pages give English delivery and durations; for example Physiotherapy is 4 years and Adapted Physical Activity is 2 years.", ["lsuFees", "lsuPhysio", "lsuAdapted"]),
        pending("each programme's precise autumn 2027 start day and whether every listed degree recruits that intake should be checked on its live programme page.", ["lsuProgrammes"]),
      ],
      ompt: [
        fact("LSU's Bangladesh-specific Bachelor rule explicitly requires an LSU-organised knowledge and ability assessment test.", ["lsuCountry"]),
        pending("the university does not identify that LSU assessment as OMPT, or publish an OMPT version, minimum score or exemption for this route on the consulted pages.", ["lsuCountry", "lsuApply"]),
      ],
    },
    featuredProgrammes: [
      { name: "Physiotherapy", level: "Bachelor", duration: "4 years", language: "English", intake: "Autumn · day to confirm", tuition: "€4,576 · 2026/27 programme page", source: "lsuPhysio" },
      { name: "Sports & Tourism Management", level: "Bachelor", duration: "3 years", language: "English", intake: "Autumn · day to confirm", tuition: "€3,630 · fee-table year unstated", source: "lsuFees" },
      { name: "Adapted Physical Activity", level: "Master", duration: "2 years", language: "English", intake: "Autumn · day to confirm", tuition: "€3,490 · fee-table year unstated", source: "lsuFees" },
      { name: "Advanced Practice Physiotherapy", level: "Master", duration: "See official page", language: "English", intake: "Autumn · day to confirm", tuition: "€3,490 · fee-table year unstated", source: "lsuFees" },
    ],
    eligibility: "Yes, subject to qualification recognition, the 65%/subject minimum, attested Bangladesh documents and the LSU assessment for Bachelor's applicants.",
    bestFor: ["Physiotherapy · health-science applicants", "Sport Coaching · relevant sports background", "Adapted Physical Activity · relevant Bachelor's graduates"],
    importantNotes: [fact("The university requires legalised/attested education documents and proof of English; its own recognition decision does not guarantee admission.", ["lsuApply", "lsuCountry"]), fact("Apply early enough for double legalisation and the temporary residence permit; the full first-year payment is an important cash-flow condition.", ["lsuApply"])],
    diplomaCgpa: {
      diploma: "unconfirmed",
      diplomaSummary: "No published diploma route",
      cgpaSummary: "65% CGPA \u00b7 no subject below 60%",
      facts: [
        fact("General minimum: CGPA at least 65% and no subject below 60% on the official transcript scale. Bangladesh Bachelor's entry uses attested SSC/HSC certificates and transcripts plus an LSU-organised assessment test.", ["lsuApply", "lsuCountry"]),
        pending("a Diploma-in-Engineering or college-diploma equivalence is not stated on the consulted LSU pages.", ["lsuCountry"]),
      ],
    },
    officialLinks: ["lsuApply", "lsuCountry", "lsuFees", "lsuProgrammes"],
  },
  {
    slug: "ism-university", name: "ISM University of Management and Economics", abbreviation: "ISM", city: "Vilnius", accent: "#aa7551", initial: "IS", area: "Business · Economics · Management", status: "dates",
    description: "An English-taught business university with an explicit HSC mathematics and GPA rule for Bangladesh and a 2027 visa-regime deadline.",
    feeSummary: "€100", deadlineSummary: "31 May 2027",
    facts: {
      fee: [
        fact("€100 application fee for international Bachelor's and Master's applications, submitted with the online application through apply.ism.lt.", ["ismApply"]),
        pending("the admissions page does not expressly state the €100 application fee's refund status or exact payment rail. Its separate €500 study-place reservation amount is explicitly non-refundable.", ["ismApply"]),
      ],
      opening: [
        fact("Early admissions begin 3 November 2026 for the September 2027 intake, for both Bachelor's and Master's applicants.", ["ismApply"]),
      ],
      deadline: [
        fact("Early round: 30 April 2027. Main round for visa-regime applicants, the relevant standard category for a Bangladesh-based applicant: 31 May 2027.", ["ismApply"]),
        fact("A different main deadline, 24 July 2027, is shown for visa-free/CIS applicants. The extra August round is for that group only, not a general Bangladesh extension; ISM's page gives conflicting 14/15 August wording, so reconfirm if relevant.", ["ismApply"]),
      ],
      academic: [
        fact("Bangladesh Bachelor's: HSC (GPA at least 4.50) with Mathematics or Higher Mathematics as an elective, plus SSC/HSC certificates and supplements. If the required maths subject is absent, ISM lists an SAT College Readiness result or at least one year of tertiary study as corrective measures.", ["ismBangladesh"]),
        fact("General Bachelor entry also calls for completed secondary education and a state maths examination or ISM maths test; an online motivation interview follows document screening.", ["ismApply"]),
        fact("Master's: relevant undergraduate degree and programme-specific background. International Marketing and Management asks for management or 18 ECTS in related subjects; Financial Economics asks economics/finance or 18 ECTS in relevant subjects; Global Leadership additionally asks one year of post-degree work.", ["ismApply", "ismMasterEntry"]),
        pending("a university-wide study-gap restriction for Bangladesh is not published on these admission pages.", ["ismApply"]),
      ],
      english: [
        fact("Bachelor minimums: IELTS 6.0, TOEFL iBT 60, PTE Academic 52, Duolingo 115 or ISM English test 55. Master's: IELTS Academic 6.5 with each section at least 6.0, TOEFL iBT 79, PTE 59, Duolingo 125 or ISM English test 70.", ["ismApply"]),
        fact("A previous education wholly taught in English may support a test waiver, but only at the admission committee's discretion; it is not an automatic MOI acceptance.", ["ismApply"]),
      ],
      tuition: [
        earlier("Current programme-page prices (pages do not explicitly label a 2027/28 fee year): BA Economics and Politics €3,570/semester (€7,140/year); BA Entrepreneurship and Innovation €4,165/semester (€8,330/year). Non-EU MA Innovation and Technology Management €4,900/semester; MA International Marketing and Management €3,675/semester.", ["ismEconomics", "ismEntrepreneurship", "ismInnovation", "ismMarketing"]),
        fact("Candidates with strong competitive scores can be considered for an ISM tuition discount up to 50%; it is competitive, not guaranteed. A visa-regime main-round study contract requires an advance equal to one semester, including a €500 non-refundable reservation component.", ["ismScholarship", "ismApply"]),
        pending("the precise 2027/28 invoice for each programme and other compulsory academic charges need confirmation from ISM.", ["ismApply"]),
      ],
      programmes: [
        fact("The current English-taught Bachelor catalogue includes Economics and Politics, Economics and Data Analytics, Finance, International Business and Communication, Business Management and Marketing, and Entrepreneurship and Innovation. Master's catalogue includes International Marketing and Management, Financial Economics, Global Leadership and Strategy, and Innovation and Technology Management. Most BA pages show 3 years plus a 6-month thesis; Entrepreneurship is 3 years including thesis. Consult each page for Master length and intake.", ["ismBachelors", "ismMasters", "ismEconomics", "ismEntrepreneurship", "ismInnovation"]),
        fact("ISM explicitly says there will be no 2027 admission to the Master's in Business Sustainability Management.", ["ismApply"]),
      ],
      ompt: [
        fact("ISM's published Bachelor route refers to its own mathematics test/state mathematics examination, and the Bangladesh-specific page offers SAT or tertiary-study corrective measures for a missing HSC maths subject.", ["ismApply", "ismBangladesh"]),
        pending("no ISM OMPT requirement, version, passing score or formal exemption is stated in these official admission instructions.", ["ismApply"]),
      ],
    },
    featuredProgrammes: [
      { name: "Economics and Politics", level: "Bachelor", duration: "3 years + thesis term", language: "English", intake: "September", tuition: "€7,140 / year · year unstated", source: "ismEconomics" },
      { name: "Entrepreneurship and Innovation", level: "Bachelor", duration: "3 years", language: "English", intake: "September", tuition: "€8,330 / year · year unstated", source: "ismEntrepreneurship" },
      { name: "International Marketing and Management", level: "Master", duration: "1.5 years + thesis term", language: "English", intake: "September", tuition: "€3,675 / semester · non-EU", source: "ismMarketing" },
      { name: "Innovation and Technology Management", level: "Master", duration: "1 year + thesis term", language: "English", intake: "September", tuition: "€4,900 / semester · non-EU", source: "ismInnovation" },
    ],
    eligibility: "Yes, for HSC applicants who meet the 4.50 GPA and maths condition (or an expressly permitted corrective route); Master's eligibility depends on the degree and chosen programme.",
    bestFor: ["International Business and Communication · HSC maths applicants", "Economics and Data Analytics · strong maths applicants", "Innovation and Technology Management · eligible graduates"],
    importantNotes: [fact("ISM conducts a motivation interview. The scholarship test in early May is for selected early-round candidates, not every applicant.", ["ismApply"]), fact("Do not confuse the €100 application fee with the separate post-offer reservation/tuition advance. For visa-regime main admission, the €500 reservation component is not refundable under any circumstances stated by ISM.", ["ismApply"])],
    diplomaCgpa: {
      diploma: "unconfirmed",
      diplomaSummary: "No published diploma route",
      cgpaSummary: "HSC GPA 4.50 + maths elective",
      facts: [
        fact("Bangladesh Bachelor's entry requires HSC with GPA at least 4.50 and Mathematics or Higher Mathematics as an elective, plus SSC/HSC certificates and supplements. If the maths subject is missing, an SAT College Readiness result or at least one year of tertiary study can correct it.", ["ismBangladesh"]),
        pending("ISM does not publish a Bangladesh Diploma-in-Engineering route on the consulted admission pages.", ["ismBangladesh", "ismApply"]),
      ],
    },
    officialLinks: ["ismApply", "ismBangladesh", "ismMasterEntry", "ismBachelors", "ismMasters", "ismScholarship"],
  },
  {
    slug: "vytautas-magnus-university", name: "Vytautas Magnus University", abbreviation: "VMU", city: "Kaunas", accent: "#886e9c", initial: "VM", area: "Liberal Arts · Business · Sciences", status: "dates",
    description: "A broad multidisciplinary university with a published 2027/28 fee schedule and unusually precise OMPT versions and scores by programme.",
    feeSummary: "€150", deadlineSummary: "1 May 2027",
    facts: {
      fee: [
        fact("€150 per application, covering up to two programme choices; non-refundable. The invoice is generated in DreamApply and the application can be submitted after payment is received.", ["vmuApply"]),
        fact("The VMU fee page discusses Flywire/local payment options and also shows bank-transfer instructions. Follow the payment instructions on the individual DreamApply invoice rather than assuming a method.", ["vmuFees", "vmuApply"]),
      ],
      opening: [
        fact("Autumn 2027/28 Bachelor's and Master's applications open 1 November 2026. The university preliminarily lists 23 August 2027 as the semester start.", ["vmuApply"]),
      ],
      deadline: [
        fact("1 May 2027 for non-EU/EFTA Bachelor's and Master's applicants, including the Bangladesh standard route; 1 July 2027 for EU/EFTA and visa-free-country applicants.", ["vmuApply"]),
        fact("15 January 2027 is an exceptional programme deadline for the Choreomundus Master's. Required OMPT tests for the Bangladesh route should be taken by 15 April 2027 to allow result submission by 1 May.", ["vmuApply", "vmuOMPT"]),
      ],
      academic: [
        fact("At least 60% CGPA in the previous relevant diploma/transcript. Bangladesh Bachelor entry requires HSC, HSC transcript, SSC and SSC transcript; Master entry also needs Bachelor diploma/supplement with an official university transcript emailed and/or posted directly to VMU.", ["vmuApply", "vmuCountry"]),
        fact("Qualifications undergo academic recognition and individual programmes can impose extra requirements or an interview. A Bachelor's applicant whose secondary studies finished five or more years ago is among those required to take OMPT; the page does not describe this as an outright study-gap ban.", ["vmuApply"]),
      ],
      english: [
        fact("Recent valid B2 evidence is required when previous studies were not in English. The FAQ publishes the full accepted list: TOEFL 87–109 iBT (534–633 PBT), IELTS 5.5–6.5, Cambridge English First (FCE) 161–180, BEC Vantage 161–180, Michigan ECCE 650+, PTE General Level 3, PTE Academic 59, TOEIC Listening and Reading 785, TOEIC Speaking and Writing 310, Duolingo 100–125, EnglishScore 400–499 (CoreSkills), and Cambridge IGCSE English First or Second Language at grade B. The relevant programme sets its point within a listed range.", ["vmuFaq", "vmuApply"]),
        fact("The British Council EnglishScore certificate is accepted at 400–499 (CoreSkills) for B2 — the same band VMU applies to Duolingo and IELTS, not a separate or conditional route.", ["vmuFaq"]),
        fact("Previous studies fully taught in English can be documented by an official school/university certificate (MOI). VMU states it offers no preparatory programme and no English admissions test, so a valid B2 certificate or an MOI is required with the application.", ["vmuFaq", "vmuApply"]),
      ],
      tuition: [
        fact("VMU's 2027/28 non-EU annual tuition table includes BA Business Administration €3,400, BA Informatics Systems €4,400, BA Sports Studies €6,000, MA Applied English Linguistics €5,000 and MA Applied Informatics €6,000. Use the full tuition table for every other programme.", ["vmuFees"]),
        fact("First study-year tuition is payable in one instalment after admission. The table notes special joint-programme arrangements: Sociolinguistics and Multilingualism is €2,500 per VMU semester with a stated 90% waiver for accepted applicants; partner fees may differ.", ["vmuApply", "vmuFees"]),
        fact("The EU/EFTA column shown on the 2027/28 page is explicitly based on 2026 standard fees pending 2027 approval; do not present those EU figures as final 2027 policy.", ["vmuFees"]),
      ],
      programmes: [
        fact("The official 2027/28 fee table names 23 Bachelor's and more than 25 Master's courses across languages, politics, business, biology, computing, education and arts. Use the official DreamApply catalogue plus the fee table for the complete active list; language, duration and intake are programme-specific. Autumn is the announced 2027/28 degree intake.", ["vmuProgrammes", "vmuFees", "vmuApply"]),
        fact("Examples include BA Business Administration and Informatics Systems; MA Applied English Linguistics and Applied Informatics. Accounting and Finance has a Ukrainian/Russian first year before English in year two, so it should not be described as fully English-taught.", ["vmuFees", "vmuApply"]),
        fact("BA Music Production, BA Performing Arts, MA Social Anthropology, MA Performing Arts and MA Choreomundus are the five programmes that carry no OMPT requirement at all.", ["vmuOMPT"]),
      ],
      ompt: [
        fact("For applicants educated in Bangladesh, VMU requires OMPT for the relevant Bachelor's and Master's programmes. Its 2027 programme chart is decisive: BA Business Administration OMPT-D ≥55%; BA Economics and Finance OMPT-D ≥65%; BA International Politics and Development Studies OMPT-A ≥65%; MA Applied English Linguistics OMPT-A ≥55%; MA Applied Informatics OMPT-D ≥70%.", ["vmuApply", "vmuOMPT"]),
        fact("Five programmes are published as OMPT NOT REQUIRED on the 2027 chart, so a Bangladeshi applicant can apply to them without sitting the test: BA Music Production, BA Performing Arts, MA Choreomundus (Erasmus Mundus), MA Social Anthropology and MA Performing Arts. Every other programme on the chart — 23 Bachelor's and 27 Master's in total — does require one.", ["vmuOMPT"]),
        fact("The chart permits at most two attempts per year and gives 15 April 2027 as the test deadline (results with the application by 1 May). For an exempt programme there is no OMPT deadline to meet, but the standard 1 May 2027 application deadline still applies.", ["vmuOMPT"]),
      ],
    },
    featuredProgrammes: [
      { name: "Business Administration", level: "Bachelor", duration: "See official page", language: "Check programme", intake: "Autumn", tuition: "€3,400 / year · 2027/28", source: "vmuFees" },
      { name: "Informatics Systems", level: "Bachelor", duration: "See official page", language: "Check programme", intake: "Autumn", tuition: "€4,400 / year · 2027/28", source: "vmuFees" },
      { name: "Applied English Linguistics", level: "Master", duration: "See official page", language: "Check programme", intake: "Autumn", tuition: "€5,000 / year · 2027/28", source: "vmuFees" },
      { name: "Applied Informatics", level: "Master", duration: "See official page", language: "Check programme", intake: "Autumn", tuition: "€6,000 / year · 2027/28", source: "vmuFees" },
    ],
    eligibility: "Yes. VMU names SSC/HSC as the Bachelor document route and Bangladeshi education as an OMPT trigger, but five programmes are published as OMPT NOT REQUIRED. Admission remains subject to recognition and programme-specific assessment.",
    bestFor: ["Music Production / Performing Arts · no OMPT required", "Business Administration · OMPT-D 55% route", "Informatics Systems · stronger maths background", "Applied English Linguistics · eligible graduates, OMPT-A 55%"],
    importantNotes: [fact("The PDF contains exemptions even though VMU's general page describes a broad Bangladesh OMPT rule. Resolve any apparent contradiction using the exact programme row and admissions office before purchasing a test.", ["vmuApply", "vmuOMPT"]), fact("Dated early OMPT testing matters: VMU says results may take up to eight business days and recommends scheduling a test at least three days ahead.", ["vmuOMPT"])],
    diplomaCgpa: {
      diploma: "unconfirmed",
      diplomaSummary: "Relevant-diploma wording \u00b7 confirm recognition",
      cgpaSummary: "60% CGPA (previous diploma)",
      facts: [
        fact("VMU publishes a minimum of at least 60% CGPA in the previous relevant diploma/transcript; the Bangladesh Bachelor route names HSC, HSC transcript, SSC and SSC transcript. Qualifications undergo academic recognition and programmes may add requirements.", ["vmuApply", "vmuCountry"]),
        pending("whether a Bangladesh Diploma-in-Engineering counts as the previous relevant diploma for Bachelor entry is not stated on the consulted pages; obtain individual recognition from VMU before applying.", ["vmuCountry"]),
      ],
    },
    officialLinks: ["vmuApply", "vmuCountry", "vmuFees", "vmuOMPT", "vmuProgrammes"],
  },
  {
    slug: "lcc-international-university", name: "LCC International University", abbreviation: "LCC", city: "Klaipėda", accent: "#527b78", initial: "LC", area: "Liberal Arts · Business · Psychology", status: "partial",
    description: "An English-language liberal arts option in Klaipėda, with a published 2027/28 BA price but no clearly dated September 2027 BA deadline yet.",
    feeSummary: "BA: pending", deadlineSummary: "Not confirmed",
    facts: {
      fee: [
        pending("the current BA programme page says an application fee may apply and directs applicants to their admissions dashboard; an exact September 2027 BA fee, payment method and refund policy are not stated there.", ["lccAdmission"]),
        fact("The MA TESOL application page currently states a €150 application fee. It does not expressly identify that fee as the BA fee or confirm the Master's fee/refund terms for the 2027 intake.", ["lccTESOL"]),
      ],
      opening: [
        fact("LCC describes BA starts in September and January and says international early admission can begin around December–January, but this is a general description rather than a published 2027/28 opening date.", ["lccAdmission"]),
        pending("the exact application opening date for September 2027 has not been officially specified on the consulted BA page.", ["lccAdmission"]),
      ],
      deadline: [
        pending("a clearly labelled final and early BA submission date for September 2027, including the Bangladesh/non-EU route, is not published on the consulted current programme page.", ["lccAdmission"]),
        earlier("For the separate January 2027 BA spring intake, LCC's page lists 15 August 2026 early, 15 September 2026 general, and 15 November 2026 only for EU/visa-free applicants. These are not September 2027 deadlines.", ["lccAdmission"]),
      ],
      academic: [
        fact("BA applications use high-school results from the last three years, a final diploma, passport and an interview; international qualifications undergo recognition. The LCC Bangladesh recognition guide lists HSC, HSC transcript, SSC and SSC transcript, and an additional LCC Skills and Knowledge Test.", ["lccAdmission", "lccCountry"]),
        fact("The MA TESOL page requires a recognised Bachelor's degree, official transcript, two recommendations and a statement of purpose.", ["lccTESOL"]),
        pending("a Bangladesh-specific minimum HSC GPA or general study-gap ceiling is not given on the consulted current BA admission page.", ["lccAdmission"]),
      ],
      english: [
        fact("BA International Business Administration lists IELTS Academic 6.0, TOEFL iBT 61, PTE Academic 53, LanguageCert IESOL B2 or another listed certificate. MA TESOL lists IELTS 7.0 or TOEFL iBT 100.", ["lccAdmission", "lccTESOL"]),
        fact("A BA certificate waiver is restricted to named English-speaking citizenship, study/exchange in those countries, or an International/European Baccalaureate. A generic Bangladesh MOI is not listed as an automatic waiver. LCC's PRIME page says Duolingo is no longer accepted for regular admissions from 2023/24 onward.", ["lccAdmission", "lccEnglish"]),
      ],
      tuition: [
        fact("LCC's current fee page explicitly lists €4,500 per academic year (60 ECTS) for 2027/28 BA programmes, excluding housing and other fees. It lists MA TESOL at €6,000 for the full two-year programme (€5,500 for LCC alumni); the TESOL page describes this price for students starting in 2026, not explicitly 2027.", ["lccTuition", "lccTESOL"]),
        fact("Need-based aid is described as 10–80% of tuition; merit and other awards have their own eligibility and limits. EU state funding is a separate route and is not a general Bangladesh entitlement.", ["lccTuition"]),
        pending("a comprehensive 2027/28 schedule of mandatory extra academic charges and 2027 MA TESOL price has not been confirmed in the cited fee page.", ["lccTuition"]),
      ],
      programmes: [
        fact("The current official BA application page lists seven English-language majors: Contemporary Communication, English Language & Literature, Global Business and Communication, International Business Administration, International Relations and Development, Psychology, and Theology. BA International Business Administration is 4 years and advertises September/January starts. The currently active MA TESOL page lists a 2-year, English-taught 90-ECTS programme with online delivery and a summer residency.", ["lccProgrammes", "lccAdmission", "lccTESOL"]),
        pending("September 2027 recruitment for each major, and current admission to any other Master's beyond TESOL, should be confirmed in LCC's live admissions portal.", ["lccProgrammes"]),
      ],
      ompt: [
        fact("The Bangladesh recognition guide specifies an additional LCC Skills and Knowledge Test for the HSC qualification route; this is not identified as OMPT.", ["lccCountry"]),
        pending("no OMPT version, score or mandatory OMPT policy is set out in the current LCC BA admissions page. Ask LCC whether its own test applies to the chosen applicant and programme.", ["lccAdmission", "lccCountry"]),
      ],
    },
    featuredProgrammes: [
      { name: "International Business Administration", level: "Bachelor", duration: "4 years", language: "English", intake: "September / January", tuition: "€4,500 / year · 2027/28", source: "lccAdmission" },
      { name: "Contemporary Communication", level: "Bachelor", duration: "See official page", language: "English", intake: "Check programme", tuition: "€4,500 / year · 2027/28", source: "lccProgrammes" },
      { name: "Psychology", level: "Bachelor", duration: "See official page", language: "English", intake: "Check programme", tuition: "€4,500 / year · 2027/28", source: "lccProgrammes" },
      { name: "TESOL", level: "Master", duration: "2 years", language: "English · online/hybrid", intake: "Check programme", tuition: "€6,000 total · 2026 starters", source: "lccTESOL" },
    ],
    eligibility: "Potentially yes: LCC's recognition guide explicitly names HSC/SSC, but adds its own Skills and Knowledge Test; admission and 2027 deadlines require direct confirmation.",
    bestFor: ["International Business Administration · liberal arts business", "Psychology · human sciences", "TESOL · qualified English-teaching graduates"],
    importantNotes: [fact("The extra LCC Bangladesh assessment is different from an OMPT certificate; confirm its format, cost and date before submitting the application.", ["lccCountry"]), fact("LCC's MA TESOL includes online coursework and a short Lithuania residency, so it is not identical to a full-time campus-based degree for migration planning.", ["lccTESOL"])],
    diplomaCgpa: {
      diploma: "unconfirmed",
      diplomaSummary: "No published diploma route",
      cgpaSummary: "Not published for Bangladesh",
      facts: [
        fact("BA applications use high-school results from the last three years, a final school-leaving diploma, passport and an interview. The LCC Bangladesh recognition guide lists HSC, HSC transcript, SSC and SSC transcript, plus an LCC Skills and Knowledge Test.", ["lccAdmission", "lccCountry"]),
        pending("a Bangladesh-specific minimum HSC GPA and a Diploma-in-Engineering equivalence are not given on the consulted LCC pages.", ["lccAdmission", "lccCountry"]),
      ],
    },
    officialLinks: ["lccProgrammes", "lccAdmission", "lccCountry", "lccTuition", "lccTESOL"],
  },
  {
    slug: "vilnius-academy-of-arts", name: "Vilnius Academy of Arts", abbreviation: "VDA", city: "Vilnius · other campuses", accent: "#9c6671", initial: "VA", area: "Art · Design · Architecture", status: "waiting",
    description: "A portfolio-led arts institution. Its next fall degree round is anticipated from December 2026, but the exact 2027 call has not yet been posted.",
    feeSummary: "€100", deadlineSummary: "Not confirmed",
    facts: {
      fee: [
        earlier("VDA's 2026/27 full-degree fee page specifies a €100 non-refundable application fee by bank transfer, with the applicant's name in the payment reference.", ["vdaFees"]),
        pending("the fee for the not-yet-opened 2027/28 degree round has not been separately confirmed.", ["vdaFees"]),
      ],
      opening: [
        fact("VDA says the next autumn 2027/28 full-degree application round is expected from December 2026. This is an expectation, not an exact confirmed opening day.", ["vdaMasters"]),
        pending("a precise day and time for the 2027/28 opening has not been officially posted on the consulted admissions page.", ["vdaMasters"]),
      ],
      deadline: [
        pending("a 2027/28 Bangladesh/non-EU BA or MA final and early deadline is not published yet.", ["vdaMasters", "vdaPortal"]),
        earlier("Do not reuse 2026 deadlines as 2027 dates: VDA's prior MA round had 28 February 2026 early and 30 June 2026 general deadlines; its extended round was restricted to applicants already able to apply for residence in Lithuania.", ["vdaMasters"]),
      ],
      academic: [
        fact("Degree applicants need a relevant secondary qualification (BA) or Bachelor diploma (MA), official translations where needed, and a portfolio. VDA academically recognises foreign qualifications; the online entrance exam plus portfolio each account for 50% of the admission score in the published process.", ["vdaAnimation", "vdaMasters", "vdaHow", "vdaRecognition"]),
        pending("Bangladesh-specific SSC/HSC/Alim equivalencies, GPA cut-offs, subject prerequisites and a general study-gap rule are not stated on the consulted VDA international pages.", ["vdaRecognition"]),
      ],
      english: [
        earlier("The published 2026/27 MA instructions request CEFR B2, IELTS 5.5 or TOEFL 75, or other proof of English. English-delivery arrangements vary: many MA subjects have Lithuanian as the main teaching language with English tutorials/support.", ["vdaMasters"]),
        pending("a 2027/28 BA-wide IELTS/PTE/Duolingo minimum and a categorical Bangladesh MOI waiver are not established on the consulted pages; check the chosen course's language field and VDA admissions.", ["vdaPortal"]),
      ],
      tuition: [
        earlier("Official 2026/27 full-degree tuition: €5,676 per academic year for BA and €7,116 per academic year for MA. VDA offers monthly tuition instalments; the application fee is €100. These are not yet verified 2027/28 rates.", ["vdaFees"]),
        earlier("The 2026 announcement offered a 50% fee reduction for eligible Ukrainian citizens; this is not a Bangladesh scholarship.", ["vdaMasters"]),
        pending("2027/28 programme-specific fees and mandatory extra academic charges await the new call.", ["vdaFees"]),
      ],
      programmes: [
        fact("The official DreamApply catalogue is the live full-degree BA/MA list. Listed examples: BA Animation (4 years, English), BA Design at Telšiai (4 years, English), MA Painting (2 years, combined Lithuanian/English). Language and campus differ markedly by course; do not assume all arts programmes are fully English-taught.", ["vdaPortal", "vdaAnimation", "vdaDesign", "vdaPainting"]),
        pending("which of these courses will accept new non-EU students in September 2027 is not yet confirmed by a 2027/28 call.", ["vdaPortal"]),
      ],
      ompt: [
        pending("VDA's full-degree admissions and programme pages reviewed here do not state an OMPT requirement, version, score or exemption. The clearly published selection is portfolio plus entrance interview/exam, not an identified OMPT.", ["vdaHow", "vdaPortal"]),
      ],
    },
    featuredProgrammes: [
      { name: "Animation", level: "Bachelor", duration: "4 years", language: "English", intake: "2027 call pending", tuition: "2027/28 not confirmed", source: "vdaAnimation" },
      { name: "Design · Telšiai", level: "Bachelor", duration: "4 years", language: "English", intake: "2027 call pending", tuition: "€5,676 / year · 2026/27", source: "vdaDesign" },
      { name: "Painting", level: "Master", duration: "2 years", language: "Lithuanian / English", intake: "2027 call pending", tuition: "€7,116 / year · 2026/27", source: "vdaPainting" },
    ],
    eligibility: "Possible, subject to foreign-qualification recognition, a relevant portfolio and entrance assessment. Bangladesh-specific academic equivalence is not officially confirmed on the consulted pages.",
    bestFor: ["Animation · strong English-language portfolio", "Design · creative applicants open to Telšiai", "Painting · graduates comfortable with mixed-language study"],
    importantNotes: [fact("Many Master's courses are principally taught in Lithuanian despite English support. VDA says a programme runs only if its minimum cohort of four is admitted.", ["vdaMasters"]), fact("VDA's published entrance assessment is 50% portfolio and 50% online exam/interview; keep high-quality portfolio links accessible to the committee.", ["vdaHow", "vdaMasters"])],
    diplomaCgpa: {
      diploma: "unconfirmed",
      diplomaSummary: "No published diploma route",
      cgpaSummary: "Not published \u00b7 portfolio-led",
      facts: [
        fact("Degree applicants need a relevant secondary qualification (BA) or a Bachelor diploma (MA), official translations where needed, and a portfolio. The online entrance exam and portfolio each account for 50% of the admission score.", ["vdaMasters", "vdaPortal"]),
        pending("Bangladesh-specific equivalencies, GPA cut-offs and the treatment of a Diploma-in-Engineering background are not stated on the consulted VDA international pages.", ["vdaRecognition"]),
      ],
    },
    officialLinks: ["vdaPortal", "vdaMasters", "vdaFees", "vdaHow", "vdaRecognition"],
  },
  {
    slug: "kaunas-university-of-technology",
    name: "Kaunas University of Technology",
    abbreviation: "KTU",
    city: "Kaunas",
    accent: "#8a2f2f",
    initial: "KT",
    area: "Engineering · Informatics · Technology · Business",
    status: "dates",
    verifiedOn: "15 November 2026",
    description:
      "Lithuania's largest technical university and its highest-ranked technological institution. KTU has published its own September 2027 international admission window and runs 50+ English-taught bachelor's and master's programmes.",
    feeSummary: "€100",
    deadlineSummary: "31 May 2027",
    facts: {
      fee: [
        fact(
          "€100 non-refundable application fee for the institutional admission of foreign citizens. The fee is not refunded once the application has been registered, and the personal invoice reference number must be quoted in the payment purpose. Transfer applicants pay the same €100.",
          ["ktuBachelor", "ktuMaster", "ktuRules2026"]
        ),
        fact(
          "After an invitation to study, KTU requires an advance tuition payment covering the first study year (60 credits) before a learning agreement is signed. From the second year the tuition fee can be paid per semester.",
          ["ktuBachelor", "ktuMaster"]
        ),
        pending(
          "a separate 2027/28 application-fee amount. The consulted official pages state €100 without tying the figure to a specific intake year, so confirm it on your own invoice before paying.",
          ["ktuBachelor"]
        ),
      ],
      opening: [
        fact(
          "KTU officially opened international admission for September 2027 on 15 October 2026: “Today, Kaunas University of Technology (KTU) opens admissions for international students… apply by 31 May, and start your studies in September 2027.”",
          ["ktuNews2027"]
        ),
        fact(
          "The application period for the 2026/27 intake ran 15 October 2025 – 1 June 2026 with studies starting 1 September 2026, so the 2027 cycle opened at the same point in the calendar one year later.",
          ["ktuBachelor", "ktuMaster"]
        ),
        fact(
          "KTU runs one international intake per year (autumn). There is no spring intake for international applicants.",
          ["ktuBachelor"]
        ),
      ],
      deadline: [
        fact(
          "31 May 2027 is the published application deadline for September 2027 entry, per KTU's own 2027 admission announcement.",
          ["ktuNews2027"]
        ),
        earlier(
          "The previous cycle closed on 1 June 2026, so a late-May closing date is the consistent pattern; do not assume the 2027 date will be extended.",
          ["ktuBachelor", "ktuMaster"]
        ),
        pending(
          "a published Bangladesh-specific deadline, and a separate final document/visa cut-off after 31 May 2027. KTU states document submission and any online tests are set per applicant after fee confirmation.",
          ["ktuBachelor"]
        ),
      ],
      academic: [
        fact(
          "Bachelor's entry: completed secondary education with a minimum average grade (CGPA) above 60% in each entry subject, plus at least one passed state or equivalent examination in any subject — or the entrance examination organised by KTU. Applicants who completed secondary education before 2018 must sit KTU's own entrance examinations.",
          ["ktuBachelor", "ktuRules2026"]
        ),
        fact(
          "Master's entry: a Bachelor's qualification degree (or integrated studies diploma) in the fields listed in Appendix 6 to the Admission Rules, a weighted grade point average of at least 60%, and a mandatory motivation assessment — a motivation letter or a motivation interview depending on the programme. An applicant who skips the motivation assessment cannot compete for admission.",
          ["ktuMaster", "ktuRules2026"]
        ),
        fact(
          "KTU is mandated by the Lithuanian Ministry of Education and Science to perform academic recognition of foreign qualifications itself, free of charge, under the Lisbon Recognition Convention. Bangladesh documents are assessed through SKVC country-specific requirements; grades are converted according to SKVC guidelines. Recognition normally takes up to one month and does not by itself guarantee admission.",
          ["ktuRecognition", "ktuBachelor"]
        ),
        pending(
          "a named Bangladesh SSC/HSC minimum GPA beyond the published 60% average, an explicit Alim/Diploma equivalence statement, and a written study-gap rule. These are assessed case by case by the International Studies Office rather than published as a Bangladesh table.",
          ["ktuRecognition"]
        ),
      ],
      english: [
        fact(
          "Bachelor's level: English at minimum CEFR B2 — IELTS overall 5.5 with every component at least 5.5, TOEFL iBT at least 75, or an equivalent international test taken within the last two years.",
          ["ktuBachelor"]
        ),
        fact(
          "Master's level: English at minimum CEFR C1 — IELTS overall 6.0 with components at least 5.5, TOEFL iBT at least 85, or an equivalent test taken within the last two years.",
          ["ktuMaster"]
        ),
        fact(
          "KTU explicitly states it may accept fully English-medium previous studies when this is stated in the degree certificate, transcript of records or a confirmation from the school, and that an applicant with no official English certificate may be given a free online English examination instead. PTE Academic is not named in the published list.",
          ["ktuBachelor"]
        ),
        pending(
          "a published PTE Academic minimum for each programme, and a formal acceptance policy for Bangladeshi MOI letters on their own. Ask the International Studies Office in writing before relying on either.",
          ["ktuBachelor"]
        ),
      ],
      tuition: [
        earlier(
          "Official 2026/27 non-EU annual tuition (published for students starting in 2026-2027): Business and Public Administration, Economics, Political Sciences, Communication and Linguistics programmes €3,250/year (€54.17 per credit); Engineering, Technology, Informatics, Physical Sciences, Mathematics, Education and Translation programmes €4,201/year (€70.02 per credit); Integrated Architecture €5,676/year for the first 240 credits and €6,985/year for credits 241–300.",
          ["ktuBachelor"]
        ),
        earlier(
          "Official Master's tuition as published for the 2025-2026 intake: Business, Public Administration, Economics, Political Sciences, Communication and Philosophy fields €4,690/year (€78.17 per credit); Engineering, Technology, Informatics, Physical and Mathematics Sciences, Education, Medical Technology and Translation fields €5,641/year (€94.02 per credit); Architecture €7,116/year (€118.60 per credit).",
          ["ktuMaster"]
        ),
        pending(
          "the Senate-approved 2027/28 fee table. KTU states fees are approved per intake by Senate decree and published on its admissions pages, so budget from the current figures but reconfirm before paying an advance tuition invoice.",
          ["ktuBachelor", "ktuMaster"]
        ),
        fact(
          "Tuition covers studies only — accommodation and food are charged separately. A tuition refund is possible if a temporary residence permit is refused, and a 100% refund applies before the academic year starts.",
          ["ktuBachelor"]
        ),
      ],
      programmes: [
        fact(
          "More than 50 English-taught bachelor's and master's programmes were open in the 2027 announcement. Undergraduate catalogue examples include Artificial Intelligence, Informatics, Business Digitalization Management, Mechatronics, Robotics, Electrical Engineering, Renewable Energy Engineering, Chemical Technology and Engineering, Engineering Physics, Aviation Engineering and New Media Language. Most bachelor's programmes are 3 or 4 years (180/240 ECTS); the single integrated programme is Architecture at 5 years (300 ECTS).",
          ["ktuNews2027", "ktuApply", "ktuProgrammesB", "ktuBachelor", "ktuAI", "ktuInformatics", "ktuBusinessDigital", "ktuMechatronics"]
        ),
        fact(
          "Master's programmes run 1.5 or 2 years (90 or 120 ECTS) and include Artificial Intelligence in Computer Science, Accounting and Auditing, Biomedical Engineering, Aeronautical Engineering, Applied Mathematics and Architecture. Applicants may list up to three programme preferences in the application.",
          ["ktuProgrammesM", "ktuMaster", "ktuMScAI", "ktuMScAccounting"]
        ),
        pending(
          "which individual programmes will be re-opened for September 2027 recruitment, since KTU states the programme list is confirmed per cycle.",
          ["ktuNews2027", "ktuApply"]
        ),
      ],
      ompt: [
        fact(
          "KTU requires the Online Mathematics Placement Test (OMPT) for holders of certain third-country qualifications — the OMPT-A or OMPT-D version — before they can be considered for admission to a specific programme. The minimum compulsory score is 75%.",
          ["ktuRecognition"]
        ),
        fact(
          "OMPT conditions: the test must be taken no later than 1 April of the current year, the certificate must be uploaded to the DreamApply application system before the application is submitted, results must be no more than two years old, and a maximum of two attempts is allowed — a third result is not accepted.",
          ["ktuRecognition"]
        ),
        pending(
          "whether Bangladesh is one of the nationalities in KTU's OMPT country list for your chosen programme. KTU presents this through an interactive country map rather than a published table, so confirm in writing with academic.recognition@ktu.lt before booking the test.",
          ["ktuRecognition"]
        ),
      ],
    },
    featuredProgrammes: [
      { name: "Artificial Intelligence", level: "Bachelor", duration: "4 years", language: "English", intake: "September 2027", tuition: "€4,201 / year · 2026/27 rate", source: "ktuAI" },
      { name: "Informatics", level: "Bachelor", duration: "4 years", language: "English", intake: "September 2027", tuition: "€4,201 / year · 2026/27 rate", source: "ktuInformatics" },
      { name: "Business Digitalization Management", level: "Bachelor", duration: "3 years", language: "English", intake: "September 2027", tuition: "€3,250 / year · 2026/27 rate", source: "ktuBusinessDigital" },
      { name: "Mechatronics", level: "Bachelor", duration: "4 years", language: "English", intake: "September 2027", tuition: "€4,201 / year · 2026/27 rate", source: "ktuMechatronics" },
      { name: "Artificial Intelligence in Computer Science", level: "Master", duration: "2 years", language: "English", intake: "September 2027", tuition: "€5,641 / year · 2025/26 rate", source: "ktuMScAI" },
      { name: "Accounting and Auditing", level: "Master", duration: "1.5 years", language: "English", intake: "September 2027", tuition: "€4,690 / year · 2025/26 rate", source: "ktuMScAccounting" },
    ],
    eligibility:
      "Yes in principle. KTU publishes an open international route with a 60% CGPA minimum, a Bachelor's/Secondary certificate route, an accepted entrance exam or state exam, and a country-specific recognition process it runs itself. For Bangladesh applicants the two decisive open questions are the OMPT requirement for the chosen programme and whether HSC evidence satisfies the 'passed state or equivalent examination' clause.",
    bestFor: [
      "Artificial Intelligence / Informatics · strong maths and programming",
      "Mechatronics / Electrical Engineering · hands-on engineering applicants",
      "Business Digitalization Management · business applicants who want a technical campus",
    ],
    importantNotes: [
      fact(
        "Apply through apply.ktu.edu only. KTU states applications are admitted exclusively through its electronic application form, and there is no spring intake.",
        ["ktuBachelor", "ktuApply"]
      ),
      fact(
        "Applications are reviewed within 2–3 working days once the fee is confirmed. A Conditional Letter does not let you start the residence-permit process — you need the Final Acceptance Letter and a mediation letter.",
        ["ktuBachelor"]
      ),
      fact(
        "KTU's strongest funding route is automatic: every applicant through apply.ktu.edu becomes a candidate for a partial or full tuition-fee waiver on academic merit, with results published after the application period closes.",
        ["ktuBachelor", "ktuMaster"]
      ),
    ],
    diplomaCgpa: {
      diploma: "unconfirmed",
      diplomaSummary: "Case-by-case recognition",
      cgpaSummary: "60% \u00b7 above 60% per entry subject (BA)",
      facts: [
        fact("Bachelor's entry: completed secondary education with a minimum average grade (CGPA) above 60% in each entry subject, plus a passed state or equivalent examination in any subject \u2014 or KTU's entrance examination. Master's entry: a relevant Bachelor's qualification and a weighted GPA of at least 60%.", ["ktuRules2026", "ktuBachelor", "ktuMaster"]),
        pending("KTU publishes no explicit Alim or Diploma equivalence statement for Bangladesh; the International Studies Office assesses such cases individually, so a Diploma-in-Engineering applicant should request a written recognition decision before applying.", ["ktuRecognition", "ktuRules2026"]),
      ],
    },
    officialLinks: ["ktuAdmissions", "ktuNews2027", "ktuBachelor", "ktuMaster", "ktuRecognition", "ktuApply"],
  },
  {
    slug: "mykolas-romeris-university",
    name: "Mykolas Romeris University",
    abbreviation: "MRU",
    city: "Vilnius",
    accent: "#2f5d8a",
    initial: "MR",
    area: "Law · Social sciences · Business · Psychology · Informatics",
    status: "dates",
    verifiedOn: "15 November 2026",
    description:
      "A Vilnius social-sciences university and Lithuania's top-ranked law school. MRU has already published the full 2027–28 cycle, including an explicit OMPT requirement for Bangladesh, and runs one intake each September.",
    feeSummary: "€100 + €50",
    deadlineSummary: "1 June 2027",
    facts: {
      fee: [
        fact(
          "Non-EU citizens pay a €100 non-refundable application fee; EU citizens, MRU alumni and Ukrainians pay €50. An application is treated as submitted only once the fee is paid — applications are not reviewed without it.",
          ["mruAdmission", "mruPsych"]
        ),
        fact(
          "On acceptance, a €50 non-refundable registration fee is payable together with the first-year tuition fee before the study contract is signed.",
          ["mruAdmission"]
        ),
        pending(
          "a 2027/28 revision to the fee amounts. The published €100 / €50 structure appears on the current admission pages alongside the 2027–28 dates but is not separately dated as a 2027 figure.",
          ["mruAdmission"]
        ),
      ],
      opening: [
        fact(
          "MRU states that online applications for the 2027–2028 academic year open on 1 November 2026 through apply.mruni.eu. This is an already-published date, not an expectation.",
          ["mruAdmission"]
        ),
        fact(
          "MRU has one intake per year, with studies commencing on 1 September. There is no spring intake for degree applicants.",
          ["mruAdmission"]
        ),
        fact(
          "International students must arrive at the University by 1 September unless their programme specifies a later start; those still awaiting a temporary residence permit may begin remotely, and non-arrival without valid cause is reported to the Migration Department.",
          ["mruPsych"]
        ),
      ],
      deadline: [
        fact(
          "1 June 2027 is the closing date for applicants from non-EU countries, which includes Bangladesh.",
          ["mruAdmission"]
        ),
        fact(
          "24 July 2027 is the closing date for EU/EFTA applicants and for countries with a VFS Global centre or whose citizens do not need a temporary residence permit to enter Lithuania. Bangladesh applicants fall under the earlier 1 June 2027 date.",
          ["mruAdmission"]
        ),
        fact(
          "MRU caps a country at 200 submitted applications to protect programme diversity. Once the Bangladesh quota is reached, no further applications from Bangladesh can be submitted — so early submission is materially safer than submitting before the deadline.",
          ["mruAdmission"]
        ),
      ],
      academic: [
        fact(
          "Bachelor's entry: a secondary education diploma or equivalent including final grades, with a minimum of 60% of the maximum possible GPA to enter the competition. Meeting the minimum does not guarantee admission, because admission is competitive.",
          ["mruAdmission"]
        ),
        fact(
          "Master's entry: a Bachelor's degree or equivalent first university degree with a minimum three-year study duration, academic transcripts for each study year, a motivational letter, and a passport copy. Some programmes require a diploma in a specific field.",
          ["mruAdmission"]
        ),
        fact(
          "Bangladesh-specific document set: HSC certificate and transcript, SSC certificate and transcript, and an OMPT result. MRU adds four categorical exclusions in its own country table: provisional certificates are accepted only if the applicant graduated within the last two years; the Alim examination does not grant access to study at MRU; backgrounds outside humanities or science are not considered; and a Diploma in Engineering does not grant access.",
          ["mruCountry"]
        ),
        fact(
          "Study gap and motivation: there is no age limit, but a gap of three years or more after high school graduation may trigger additional knowledge evaluation tests. Motivational letters are screened with specialised software and must be written without AI assistance.",
          ["mruAdmission"]
        ),
        pending(
          "a published Bangladesh HSC GPA cut-off above the stated 60% overall minimum, and whether HSC Science/Commerce backgrounds map to specific programmes without a case-by-case review.",
          ["mruCountry"]
        ),
      ],
      english: [
        fact(
          "Required level B2, with these accepted equivalences: Duolingo 100–125 (MRU's recommended option), TOEFL iBT 72–94, IELTS 5.5–6.5, PTE Academic 59–75, IGCSE English First Language grade E/3 or above, Cambridge O Level/GCSE English Language grade E/3 or above, and Cambridge English B2 First / C1 Advanced at 162 or above on the Cambridge scale.",
          ["mruAdmission"]
        ),
        fact(
          "If you have no certificate, you can sit MRU's own online English level test free of charge and select it inside the application. No certificate is required if English is your native language or your previous studies were conducted fully in English.",
          ["mruAdmission"]
        ),
        fact(
          "Applicants below B2 can take MRU's Preparatory English Language Courses online before degree studies.",
          ["mruAdmission"]
        ),
        pending(
          "whether a Bangladeshi MOI letter alone is accepted as the 'previous studies fully in English' proof. MRU states the principle but does not publish a Bangladesh-specific acceptance statement.",
          ["mruAdmission"]
        ),
      ],
      tuition: [
        earlier(
          "Official 2026–2027 tuition, as published on each programme page: Psychology €4,200/year (3.5 years, 210 ECTS); English for Specific Purposes and the Second Foreign Language €4,200/year (3.5 years); Communication and Digital Marketing €3,250/year (3 years, 180 ECTS); Law and Global Security €3,250/year (3.5 years, 210 ECTS).",
          ["mruPsych", "mruESP", "mruMarketing", "mruLawSecurity"]
        ),
        earlier(
          "Official 2026–2027 Master's tuition: European Union Law and Governance (double degree) €4,690/year; Business Economics and Sustainable Development €4,690/year; Law, Technology and Business €3,518/year.",
          ["mruEUlaw", "mruBizEcon", "mruLawTech"]
        ),
        fact(
          "MRU states it charges the same tuition to EU and non-EU citizens, and that a student continues to pay the tuition fee that applied at the time of admission.",
          ["mruPsych", "mruBizEcon"]
        ),
        pending(
          "the 2027–28 tuition table. Every figure above is explicitly labelled 2026-2027 on the programme page, so treat it as the current rate rather than a confirmed 2027 price.",
          ["mruPsych", "mruAdmission"]
        ),
      ],
      programmes: [
        fact(
          "English-taught bachelor's programmes include Psychology (3.5 years), Communication and Digital Marketing (3 years), Global Business and Modern Marketing, Business Management and Startup Building, Law and Global Security (3.5 years), English for Specific Purposes and the Second Foreign Language, English for Specific Purposes and Korean Studies, and joint Digital Media Design and Game Development programmes with Dongseo University in South Korea.",
          ["mruPsych", "mruMarketing", "mruLawSecurity", "mruESP", "mruApply"]
        ),
        fact(
          "English-taught master's programmes include European Union Law and Governance (double degree) and Business Economics and Sustainable Development at 1.5 years, Law, Technology and Business at 1.5 years, International Law, Cybersecurity Management, Financial Management, Project Management and an MBA.",
          ["mruEUlaw", "mruBizEcon", "mruLawTech", "mruApply"]
        ),
        pending(
          "the confirmed September 2027 opening for each individual programme, and whether the Dongseo joint degrees recruit a Bangladesh cohort for 2027.",
          ["mruApply"]
        ),
      ],
      ompt: [
        fact(
          "MRU's Bangladesh country-specific requirements list the Online Mathematics Placement Test (OMPT) result as a mandatory document for Bachelor's applicants from Bangladesh, alongside the HSC and SSC certificates and transcripts.",
          ["mruCountry"]
        ),
        fact(
          "MRU states the University may additionally require applicants to submit OMPT results, and publishes a dedicated OMPT requirements PDF with the applicable programmes and scores for the current cycle.",
          ["mruAdmission", "mruOMPT"]
        ),
        pending(
          "the exact OMPT version and passing score applicable to a Bangladesh applicant for a specific 2027 programme. The MRU OMPT PDF covers the 2026 cycle, so download the updated version before booking the test.",
          ["mruOMPT"]
        ),
      ],
    },
    featuredProgrammes: [
      { name: "Psychology", level: "Bachelor", duration: "3.5 years", language: "English", intake: "September 2027", tuition: "€4,200 / year · 2026–27", source: "mruPsych" },
      { name: "Communication and Digital Marketing", level: "Bachelor", duration: "3 years", language: "English", intake: "September 2027", tuition: "€3,250 / year · 2026–27", source: "mruMarketing" },
      { name: "Law and Global Security", level: "Bachelor", duration: "3.5 years", language: "English", intake: "September 2027", tuition: "€3,250 / year · 2026–27", source: "mruLawSecurity" },
      { name: "English for Specific Purposes & Second Foreign Language", level: "Bachelor", duration: "3.5 years", language: "English", intake: "September 2027", tuition: "€4,200 / year · 2026–27", source: "mruESP" },
      { name: "European Union Law and Governance", level: "Master", duration: "1.5 years", language: "English", intake: "September 2027", tuition: "€4,690 / year · 2026–27", source: "mruEUlaw" },
      { name: "Law, Technology and Business", level: "Master", duration: "1.5 years", language: "English", intake: "September 2027", tuition: "€3,518 / year · 2026–27", source: "mruLawTech" },
    ],
    eligibility:
      "Conditionally yes, and MRU is unusually explicit about Bangladesh. HSC and SSC certificates plus transcripts and an OMPT result are required; Alim is explicitly excluded, a Diploma in Engineering is explicitly excluded, only humanities or science backgrounds are considered, and provisional certificates are accepted only within two years of graduation. The 200-application country quota means the practical risk is the quota closing, not the deadline.",
    bestFor: [
      "Law and Global Security / EU Law · law-oriented applicants",
      "Psychology · social-science applicants with a science or humanities background",
      "Communication and Digital Marketing · media, SEO and brand careers",
    ],
    importantNotes: [
      fact(
        "Bangladesh applicants need an OMPT result for Bachelor's admission. This is stated in MRU's own Bangladesh country table, so plan and budget for the test before the 1 June 2027 deadline.",
        ["mruCountry", "mruOMPT"]
      ),
      fact(
        "Alim does not give access to MRU, and a Diploma in Engineering does not either. If a student's route is one of those, redirect them to a different institution rather than submitting an application that will be refused.",
        ["mruCountry"]
      ),
      fact(
        "The motivational letter is checked for AI-generated text. MRU says authenticity is verified with specialised software, so a student should write it themselves.",
        ["mruAdmission"]
      ),
      fact(
        "Master's applicants from Africa, the Americas, Australia, Pakistan and Turkey must have transcripts sent directly by their previous institution to recognition@mruni.eu. Bangladesh is listed under the Bachelor's table rather than this Master's list, so confirm the transcript route with MRU before applying.",
        ["mruCountry"]
      ),
    ],
    diplomaCgpa: {
      diploma: "excluded",
      diplomaSummary: "Diploma in Engineering excluded",
      cgpaSummary: "60% of maximum GPA (BA)",
      facts: [
        fact("Bachelor's entry requires a secondary education diploma or equivalent with final grades and a minimum of 60% of the maximum possible GPA to enter the competitive ranking; Master's entry needs a first university degree of at least three years.", ["mruAdmission", "mruApply"]),
        fact("MRU's Bangladesh country table lists HSC, SSC and an OMPT result and states categorically that a Diploma in Engineering does not grant access to study at MRU (the Alim examination is excluded too).", ["mruCountry"]),
      ],
    },
    officialLinks: ["mruAdmission", "mruCountry", "mruApply", "mruPsych", "mruOMPT"],
  },
  {
    slug: "kazimieras-simonavicius-university",
    name: "Kazimieras Simonavičius University",
    abbreviation: "KSU",
    city: "Vilnius",
    accent: "#3c5f7a",
    initial: "KS",
    area: "Business · Aviation · Communication · Creative industries",
    status: "dates",
    verifiedOn: "17 November 2026",
    description:
      "A private university in Vilnius (formerly the Vilnius Academy of Business Law) with a business, aviation and creative-industries focus. KSU has already published its full September 2027 cycle on its own DreamApply portal, including per-programme tuition, deadlines and entry requirements.",
    feeSummary: "€250",
    deadlineSummary: "1 March 2027",
    facts: {
      fee: [
        fact(
          "€250 non-refundable application registration fee for international applicants, paid once the admissions team has reviewed the submitted application and invited the applicant to the next stage. A reduced €100 fee applies to Lithuanian applicants. Payment is accepted only through Flywire, using the link on the invoice the University issues; the applicant bears the international transfer charge.",
          ["ksuApply", "ksuAdmission2027"]
        ),
        fact(
          "The fee is non-refundable in every case, including an unsatisfactory interview, a failed academic assessment, unacceptable documents, or withdrawal — and paying it does not guarantee admission. KSU publishes this in bold on its application portal.",
          ["ksuApply"]
        ),
        fact(
          "Two further administrative charges are published: a €250 re-registration fee to change programme before an Acceptance Letter is issued, and a €500 study-place change fee after it is issued (plus any tuition difference). Duplicate DreamApply accounts can attract a €25 surcharge per duplicate application.",
          ["ksuApply"]
        ),
        earlier(
          "One block of the Admission 2027 page also states a standard fee of €200 alongside the €250 figure. The application portal and every programme page show €250, so budget €250 and confirm the amount on the invoice before paying.",
          ["ksuAdmission2027", "ksuBA"]
        ),
      ],
      opening: [
        fact(
          "KSU has opened the Fall semester 2027/28 cycle: applications for BA Business Management, BA Aviation Management and BA Communication and Digital Media opened on 5 November 2026; BA Fashion Business and Communication and BA Film Business Management open on 1 December 2026; MA Fashion Management opened on 15 October 2026.",
          ["ksuBA", "ksuAviation", "ksuComm", "ksuFashion", "ksuFilm", "ksuMAFashion"]
        ),
        fact(
          "A spring semester 2027 round runs in parallel for some programmes: the MBA closed on 31 December 2026 for a March 2027 start, and MA Organizational Innovation and Management closed its spring round on 1 November 2026 for a 1 March 2027 start.",
          ["ksuMBA", "ksuMAOrg"]
        ),
        fact(
          "Only one degree programme may be chosen per application. KSU states that an applicant may hold only one DreamApply account, and that programme availability can differ by citizenship and intake — if a programme is not shown after selecting citizenship, a quota or restriction is in force.",
          ["ksuApply"]
        ),
      ],
      deadline: [
        fact(
          "1 March 2027, 23:59:59 Eastern European Time is the published application deadline for the September 2027 (Fall 2027/28) intake on every open bachelor's and most master's programmes.",
          ["ksuBA", "ksuAviation", "ksuComm", "ksuFashion", "ksuFilm", "ksuMAOrg"]
        ),
        fact(
          "Studies for the Fall 2027/28 intake commence on 1 October 2027.",
          ["ksuBA", "ksuAviation"]
        ),
        pending(
          "a Bangladesh-specific deadline or earlier document cut-off. KSU applies the single 1 March 2027 date to all non-EU applicants on the programme pages consulted, but the country-specific requirements page is served behind a security check that blocked retrieval, so no separate Bangladesh date could be read.",
          ["ksuAdmission2027"]
        ),
      ],
      academic: [
        fact(
          "Bachelor's entry: completed secondary education. Applicants must also show proof of completed final-year school examinations in Mathematics and one other subject of choice; Mathematics may be replaced by a science or IT subject, and commerce-profile candidates may substitute any commerce-related subject. BA Communication and Digital Media and BA Fashion Business and Communication instead require two subjects of choice.",
          ["ksuBA", "ksuAviation", "ksuComm", "ksuFashion"]
        ),
        fact(
          "Entry qualification documents are accepted in English only. On-campus students must bring and submit the originals on arrival in Lithuania; online-format students submit originals only at the final stage if they come to Lithuania.",
          ["ksuBA", "ksuMAOrg"]
        ),
        fact(
          "Master's entry: an undergraduate diploma, with the accepted Bachelor's fields named per programme (Management, Business and other Social Sciences for the MBA, Organizational Innovation and Management, Fashion Management and Aviation Management; Communication and other Social Sciences for Strategic Communication Studies).",
          ["ksuMBA", "ksuMAOrg", "ksuMAStrat", "ksuMAFashion", "ksuMAAviation"]
        ),
        fact(
          "Academic gap: KSU assesses the period since the applicant's previous formal education. A gap of one to five years is generally acceptable at Bachelor's and Master's level; a longer gap is treated as an academic risk factor and the application may not be accepted for further processing.",
          ["ksuApply"]
        ),
        pending(
          "a Bangladesh-specific minimum HSC GPA or grade average. KSU's programme pages state no numerical grade minimum for foreign qualifications — entry is decided by document assessment plus the recorded interview — and the country-specific requirements page could not be retrieved, so no Bangladesh threshold is recorded here.",
          ["ksuBA"]
        ),
      ],
      english: [
        fact(
          "Bachelor's level: an English language certificate or test result may be submitted but is explicitly not mandatory. KSU states that the applicant's English — pronunciation, clarity of speech and ability to communicate in an academic environment — is assessed in the recorded introductory or University interview in every case.",
          ["ksuBA", "ksuComm", "ksuFashion", "ksuAviation"]
        ),
        fact(
          "Master's level: evidence is either an English language grade of 8 or higher in the Bachelor's diploma supplement, or an internationally recognised certificate or test confirming B2 or above (KSU names IELTS and TOEFL as examples). No additional certificate is required if the diploma grade requirement is met, and KSU states the interview assessment takes priority over submitted grades, certificates and test results.",
          ["ksuMAOrg", "ksuMAAviation", "ksuMAFashion", "ksuMAStrat"]
        ),
        pending(
          "a named IELTS/TOEFL/PTE/Duolingo score band. KSU publishes no numeric minimum for any test — only 'B2 or higher' at Master's level — so no score can be quoted to a student.",
          ["ksuMAOrg"]
        ),
      ],
      tuition: [
        fact(
          "Published 2027/28 tuition: BA Business Management, BA Communication and Digital Media, BA Fashion Business and Communication and BA Film Business Management are €2,450 per semester (€4,900 per academic year) on campus; BA Aviation Management is €6,000 per year; BA Business Management in the online-plus-final-semester format is €1,500 per semester.",
          ["ksuBA", "ksuComm", "ksuFashion", "ksuFilm", "ksuAviation"]
        ),
        fact(
          "Published 2027/28 Master's tuition: MA Aviation Management €4,000 per semester; MBA €3,450 per semester; MA Organizational Innovation and Management €9,300 per programme (1.5 years); MA Strategic Communication Studies €9,300 per programme; MA Fashion Management €7,800 per programme; the online-plus-final-semester master's variants are €2,100 per semester.",
          ["ksuMAAviation", "ksuMBA", "ksuMAOrg", "ksuMAStrat", "ksuMAFashion"]
        ),
        fact(
          "Payment schedule for applicants from abroad: the first mandatory payment must cover three semesters (1.5 years of study) on the €2,450-per-semester bachelor's programmes, and the full programme fee for the whole 1.5-year period on the master's programmes, before KSU can accept the applicant and support a temporary residence permit application.",
          ["ksuBA", "ksuMAOrg", "ksuMAFashion"]
        ),
        pending(
          "scholarships, discounts or tuition reductions for international students in the 2027/28 cycle. No scholarship scheme appears on the programme pages or the application portal consulted.",
          ["ksuApply"]
        ),
      ],
      programmes: [
        fact(
          "KSU's 2027/28 catalogue lists 6 bachelor's programmes: Aviation Management (3.5 years, 210 ECTS), Business Management (3.5 years, 210 ECTS), Business Management in the online-plus-final-semester format (3.5 years, distance learning), Communication and Digital Media (3.5 years), Fashion Business and Communication (3.5 years) and Film Business Management (3 years, 180 ECTS).",
          ["ksuCatalogue", "ksuBA", "ksuAviation", "ksuComm", "ksuFashion", "ksuFilm"]
        ),
        fact(
          "The same catalogue lists 7 master's programmes: Aviation Management (1.5 years, 90 ECTS), Fashion Management (1.5 years), Master of Business Administration (1 year, 60 ECTS), Organizational Innovation and Management (1.5 years) and its online variant, Strategic Communication Studies (1.5 years) and its online variant.",
          ["ksuCatalogue", "ksuMAAviation", "ksuMAFashion", "ksuMBA", "ksuMAOrg", "ksuMAStrat"]
        ),
        fact(
          "BA Film Business Management is flagged on its own programme page as 'Programme is being accredited', so its status for the 2027/28 intake should be confirmed before a student relies on it.",
          ["ksuFilm"]
        ),
      ],
      ompt: [
        pending(
          "OMPT: no OMPT requirement, version, passing score or exemption is published on any KSU programme page or on the application portal. The only mathematics element published is proof of a Mathematics (or science/IT/commerce substitute) exam in the final school year. Silence is not a formal exemption — confirm with KSU admissions before assuming no test is needed.",
          ["ksuBA", "ksuAviation", "ksuApply"]
        ),
      ],
    },
    featuredProgrammes: [
      { name: "Business Management", level: "Bachelor", duration: "3.5 years", language: "English", intake: "October 2027", tuition: "€4,900 / year · 2 × €2,450 semester", source: "ksuBA" },
      { name: "Aviation Management", level: "Bachelor", duration: "3.5 years", language: "English", intake: "October 2027", tuition: "€6,000 / year", source: "ksuAviation" },
      { name: "Communication and Digital Media", level: "Bachelor", duration: "3.5 years", language: "English", intake: "October 2027", tuition: "€4,900 / year · 2 × €2,450 semester", source: "ksuComm" },
      { name: "Fashion Business and Communication", level: "Bachelor", duration: "3.5 years", language: "English", intake: "October 2027", tuition: "€4,900 / year · 2 × €2,450 semester", source: "ksuFashion" },
      { name: "Organizational Innovation and Management", level: "Master", duration: "1.5 years", language: "English", intake: "October 2027", tuition: "€6,200 / year · €9,300 per 1.5-year programme", source: "ksuMAOrg" },
      { name: "Aviation Management", level: "Master", duration: "1.5 years", language: "English", intake: "October 2027", tuition: "€8,000 / year · 2 × €4,000 semester", source: "ksuMAAviation" },
    ],
    eligibility:
      "Probably, subject to document assessment. KSU publishes no numerical HSC GPA minimum for foreign qualifications: a completed secondary education with final-year exam proof in Mathematics (or a science/IT/commerce substitute) plus one other subject is what is published, and the decision is made by document review plus a recorded interview. English is assessed in that interview, so an IELTS certificate is not compulsory at Bachelor's level.",
    bestFor: [
      "Aviation Management · applicants targeting airlines, airports and ground handling",
      "Business Management · applicants wanting a semester-based fee and a recorded-interview entry route",
      "Communication and Digital Media · media, brand and social-media careers",
    ],
    importantNotes: [
      fact(
        "Budget the first payment at 1.5 years, not one semester: on-campus bachelor's applicants from abroad must pay three semesters (€7,350 on the €2,450/semester programmes) before KSU accepts them and issues the documents for a temporary residence permit.",
        ["ksuBA"]
      ),
      fact(
        "A motivation letter addressing four points — choice of field, financial planning, academic and professional experience since the last qualification, and future plans — is mandatory, and a recorded interview through the admission system is a required stage. If the introductory interview is judged unsatisfactory, an additional University interview is required.",
        ["ksuBA", "ksuApply"]
      ),
      fact(
        "A study gap longer than five years is treated as an academic risk factor that can stop the application from being processed further. A student who finished HSC more than five years ago should expect the gap to be examined rather than assumed acceptable.",
        ["ksuApply"]
      ),
      fact(
        "The application fee is non-refundable even if the interview or document assessment fails, so the documents should be checked before payment. Programme changes afterwards cost €250 (before the Acceptance Letter) or €500 (after it), plus any tuition difference.",
        ["ksuApply"]
      ),
    ],
    diplomaCgpa: {
      diploma: "unconfirmed",
      diplomaSummary: "No published diploma route",
      cgpaSummary: "No published grade minimum",
      facts: [
        fact("Bachelor's entry is a completed secondary education with proof of final-year examinations in Mathematics and one other subject (Mathematics replaceable by a science, IT or — for commerce profiles — commerce subject). No numeric grade minimum is published for foreign qualifications.", ["ksuBA", "ksuAviation"]),
        pending("how a Bangladesh Diploma-in-Engineering is treated at entry, and whether it can replace the secondary-education requirement. No statement appears on the programme pages or the application portal consulted.", ["ksuApply"]),
      ],
    },
    officialLinks: ["ksuAdmission2027", "ksuApply", "ksuCatalogue", "ksuBA", "ksuAviation"],
  },
  {
    slug: "european-humanities-university",
    name: "European Humanities University",
    abbreviation: "EHU",
    city: "Vilnius",
    accent: "#4a6b5a",
    initial: "EH",
    area: "Humanities · Social sciences · Design · Informatics",
    status: "dates",
    verifiedOn: "17 November 2026",
    description:
      "A private, internationally funded humanities university in central Vilnius, teaching in English, Russian and Belarusian. Two distinguishing facts for a Bangladeshi applicant: the Bachelor's English requirement is published at A2 rather than B2, and no application fee is published at all.",
    feeSummary: "No application fee published",
    deadlineSummary: "23 August 2027",
    facts: {
      fee: [
        fact(
          "No application or registration fee is published anywhere in EHU's admission pages, admission calendar, financial-conditions page or its institutional admission rules PDFs. The only payment the university describes is tuition, made after a study contract is signed. Unlike almost every other institution in this guide there is no charge to apply.",
          ["ehuAdmissions", "ehuBA", "ehuMA", "ehuFinance", "ehuBAPdf", "ehuMAPdf"]
        ),
        fact(
          "Tuition is billed per semester. First-semester payment falls due before classes begin; the 2026 intake had until 5 October 2026. EHU publishes that a deferral of up to one month, or an instalment plan with an initial payment of 50% of the semester fee, may be granted on written request after enrolment.",
          ["ehuFinance"]
        ),
        pending(
          "any 2027/28 application fee. The 2026/27 rules and the current admissions pages publish none; if EHU introduces one for the next cycle it would appear on the financial-conditions page first.",
          ["ehuFinance"]
        ),
      ],
      opening: [
        fact(
          "Applications for the main 2026/27 intake are submitted through EHU's online portal, which the admissions page opens from 23 November 2026. A separate winter round runs from 23 November 2026 to 19 January 2027 for two English-taught programmes only — BA Informatics and MA International Business and Trade Law (LL.M).",
          ["ehuAdmissions", "ehuCalendar", "ehuApply"]
        ),
        fact(
          "EHU runs admission in two cycles with their own calendars: the main autumn cycle and the winter (spring-semester) cycle. The winter calendar fixes document acceptance at 19 January 2027, online interviews on 21-22 January 2027, the Admissions Committee recommendation on 26 January 2027 and contract signing on 28-29 January 2027.",
          ["ehuCalendar"]
        ),
      ],
      deadline: [
        fact(
          "23 August 2027 is the published submission date for the online application on the main intake, stated on EHU's admissions landing page. Per-programme stages can differ, and EHU advises checking the Bachelor's and Master's sections rather than relying on the single date.",
          ["ehuAdmissions"]
        ),
        fact(
          "19 January 2027 is the separate winter-round deadline, and it applies only to BA Informatics and MA International Business and Trade Law (LL.M). A Bangladeshi applicant targeting those two programmes should treat January, not August, as the real deadline.",
          ["ehuCalendar"]
        ),
        pending(
          "a Bangladesh-specific deadline or an earlier document cut-off. EHU publishes one calendar for all applicants and its country document list sets requirements but no dates, so no separate Bangladesh date could be read.",
          ["ehuDocuments"]
        ),
      ],
      academic: [
        fact(
          "Bangladesh secondary education route, published on EHU's own country list: Higher Secondary Certificate plus its Academic Transcript, and Secondary School Certificate plus its Academic Transcript — four documents in total. The HSC is the named entry award.",
          ["ehuDocuments"]
        ),
        fact(
          "Bangladesh higher education route for Master's entry: the Bachelor diploma, the Bachelor diploma supplement or academic transcript, and a confirmation of the study period and the degree conferred, sent directly by the university to admission@ehu.lt. The direct-sent confirmation is a requirement, not a courtesy copy.",
          ["ehuDocuments"]
        ),
        fact(
          "Education obtained outside Lithuania must go through EHU's own academic recognition procedure; the university states that without a positive recognition decision further participation in the admission competition is impossible. For foreign applicants EHU performs this assessment itself, free of charge, after the applicant ticks the consent box in the application form. It may take up to one month and is completed no later than three days before the interview.",
          ["ehuMA", "ehuMAPdf", "ehuBAPdf"]
        ),
        fact(
          "Master's applicants are ranked on a competitive score: (FR × 0.6) + (AG × 0.4), where FR is the final diploma research/project grade and AG the average grade on the diploma transcript. The published passing score is at least 8 out of 10, or 80% of the maximum possible score in the applicant's own education system. EHU converts onto its own 10-point scale; no Bangladesh CGPA-to-percentage conversion is applied by this guide.",
          ["ehuMA"]
        ),
        fact(
          "BA Business Economics and BA Informatics admit without an entrance exam, on a competitive score of KB = (0.25 × Mathematics) + (0.25 × English) + (0.25 × GPA) + (0.25 × interview). An applicant relying only on school-certificate grades instead of national exam results has a reduction coefficient applied: 0.9 for Business Economics, 0.8 for Informatics.",
          ["ehuBA"]
        ),
        fact(
          "Where the applicant's country requires state examinations for higher-education entry, EHU requires the certificates. An applicant without them sits EHU's internal Readiness for Higher Education exam — 100 questions across astronomy, biology, geography, history, art history, literature, social studies, physics and chemistry, two hours, online.",
          ["ehuBA", "ehuBAPdf"]
        ),
        pending(
          "how a Bangladesh Diploma-in-Engineering is treated at entry, and whether it can replace the HSC. EHU's country list names only HSC and SSC for Bangladesh and its admission rules describe secondary and higher education without addressing a four-year vocational diploma.",
          ["ehuDocuments", "ehuBAPdf"]
        ),
      ],
      english: [
        fact(
          "Bachelor's applicants must confirm English at A2 or higher — far below the B2 most institutions in this guide require. EHU accepts a national exam result, an international certificate (TOEFL, IELTS, Cambridge English), a diploma or transcript from a linguistic university, translation faculty or linguistic college, or its own internal Advanced Speech Test (URT).",
          ["ehuBA"]
        ),
        fact(
          "An applicant who cannot confirm A2 may still start and must reach A2 before the third semester, through a 12-ECTS English course the university provides. EHU explicitly excludes BA Public Policy and Political Communication and BA Business Economics from this grace period — for those two, confirming English is a mandatory admission requirement.",
          ["ehuBA"]
        ),
        fact(
          "Master's applicants must confirm English at B2 or higher, by international certificate, by a diploma showing previous study in English, by a linguistic diploma or transcript, or by EHU's internal Master's English exam (written test 100 minutes plus a 7-10 minute oral interview, both online). EHU Bachelor's graduates with a final English grade of 8 or higher may use that grade instead.",
          ["ehuMA"]
        ),
        fact(
          "The internal Bachelor's exam is the Advanced Speech Test (URT): a 60-minute written test plus a 7-10 minute oral interview with an examiner, taken online, and applicants may attempt it twice — once during Open Days and once in the main exam session.",
          ["ehuBA"]
        ),
      ],
      tuition: [
        fact(
          "Bachelor's full-time, per semester for the 2026 intake, payable by non-Belarusian citizens: Business Economics €1,800; Informatics €1,850; Law €1,950; Media and Communication €1,950; Visual Design €1,950; Game Creation €2,050; European Heritage and Creative Tourism €1,820; Theater Art and Acting €2,180.",
          ["ehuFees"]
        ),
        fact(
          "Bachelor's part-time (low-residence) is materially cheaper per semester: Law €1,560; Media and Communication €1,560; Visual Design €1,560; Informatics €1,300; European Heritage and Creative Tourism €1,450.",
          ["ehuFees"]
        ),
        fact(
          "Master's, per semester for non-Belarusian citizens: MBA €3,750; International Business and Trade Law LL.M. €2,120; International Law and Security Studies €2,120; Public Policy and Political Communication €2,120; Gender Studies €2,120; Cultural Heritage Development €2,120; Conceptual Design and Contemporary Art €2,240.",
          ["ehuFees"]
        ),
        fact(
          "A portfolio-competition grant system can waive 100% or 50% of tuition, assessed every semester, and is open to students of all programmes and formats except those at branch campuses. Students may enter only after signing the contract and paying the first semester, and a first-semester payment is never lost if a grant is later won — it is refunded or held against future semesters.",
          ["ehuGrants", "ehuBA", "ehuMA"]
        ),
        earlier(
          "The published tuition table is labelled for 2026 enrolment. It is the current published rate but is not a 2027/28 schedule; EHU has not yet posted next year's figures.",
          ["ehuFees"]
        ),
      ],
      programmes: [
        fact(
          "EHU states that for 2027/28 it opens 9 Bachelor's programmes (full-time and part-time), 6 Master's programmes in a blended format, and 1 PhD in Philosophy. The published 2026 Bachelor's list runs: Business Economics, Law, Media and Communication, Informatics (Russian and English streams), Game Creation, Visual Design (Russian and English streams), European Heritage and Creative Tourism, Theater Art and Acting, and Politics and International Relations.",
          ["ehuAdmissions", "ehuBA"]
        ),
        fact(
          "English-taught provision is narrower than the overall catalogue. On the 2026 list only Informatics, Visual Design and Game Creation are taught in English at Bachelor level alongside Russian-language streams; most humanities programmes run in Russian. A Bangladeshi applicant who needs an English-taught degree should confirm the language of the exact programme before applying.",
          ["ehuBA"]
        ),
        fact(
          "Master's programmes: MBA, Conceptual Design and Contemporary Art (English), Public Policy and Political Communication, Cultural Heritage Development, Gender Studies (English), International Business and Trade Law LL.M. (English), International Law and Security Studies (English). Master's study is delivered in a continuous session-based blended format with final assessment on campus.",
          ["ehuMA", "ehuMAPdf"]
        ),
        earlier(
          "The Politics and International Relations programme page states there are no admissions in 2026 for that programme, with a 1 October 2027 start. It appears in the catalogue but is not open on the 2026 cycle — do not treat it as available without confirming.",
          ["ehuBA"]
        ),
      ],
      ompt: [
        pending(
          "any OMPT requirement, version or passing score. EHU's admission pages, its institutional admission rules PDFs and its country document list for Bangladesh make no mention of OMPT or of any mathematics placement test. This is recorded as unconfirmed, not as an exemption — several third-party sites describe EHU as requiring no OMPT, but no EHU page found says so, so that claim is not published here.",
          ["ehuBA", "ehuMA", "ehuBAPdf", "ehuMAPdf", "ehuDocuments"]
        ),
        fact(
          "EHU does publish an internal mathematics-adjacent route only in the sense that BA Business Economics and BA Informatics score Mathematics as one quarter of the competitive score. That is a scoring component, not a placement test and not an OMPT equivalent.",
          ["ehuBA"]
        ),
      ],
    },
    featuredProgrammes: [
      { name: "Informatics (English-taught)", level: "Bachelor", duration: "4 years", language: "English", intake: "Autumn", tuition: "€1,850 / semester", source: "ehuFees" },
      { name: "Visual Design (English-taught)", level: "Bachelor", duration: "4 years", language: "English", intake: "Autumn", tuition: "€1,950 / semester", source: "ehuFees" },
      { name: "Game Creation", level: "Bachelor", duration: "4 years", language: "English, Russian", intake: "Autumn", tuition: "€2,050 / semester", source: "ehuFees" },
      { name: "International Business and Trade Law (LL.M.)", level: "Master", duration: "1.5 years", language: "English", intake: "Autumn, Winter", tuition: "€2,120 / semester", source: "ehuFees" },
    ],
    eligibility:
      "Bachelor's entry for a Bangladeshi applicant is HSC plus transcript and SSC plus transcript, with English confirmed at A2 or above and education recognised by EHU's own academic recognition procedure. There is no application fee and no published OMPT obligation. Master's entry needs a recognised Bachelor's degree, B2 English, a competitive score of at least 8/10, and an online interview.",
    bestFor: [
      "Applicants whose English is below the B2 most Lithuanian universities demand",
      "Students wanting no application fee at all",
      "Humanities, design, media and social-science profiles",
      "Applicants who want the university to handle qualification recognition itself",
    ],
    importantNotes: [
      fact(
        "EHU's A2 English floor is genuinely lower than the B2 standard elsewhere, but it is not a free pass: the two programmes most often chosen by international applicants — Public Policy and Political Communication and Business Economics — are explicitly excluded from the remedial route and require confirmation before enrolment.",
        ["ehuBA"]
      ),
      fact(
        "Most of EHU's humanities teaching is in Russian, not English. An applicant who does not study Russian should confirm the language of instruction for the specific programme rather than assuming the English-taught stream exists for it.",
        ["ehuBA"]
      ),
      fact(
        "Documents not issued in English, Russian, Lithuanian, Belarusian or Ukrainian need an official translation bound to a certified copy of the original and attested by the translator. Both the original and the translation go into the application.",
        ["ehuDocuments"]
      ),
      fact(
        "The Bangladesh Master's route requires a confirmation of the study period and degree conferred sent directly from the awarding university to admission@ehu.lt. An applicant cannot supply this document themselves, so the request should be made early.",
        ["ehuDocuments"]
      ),
      earlier(
        "The document list cited here is the shared Google Document EHU publishes for country requirements. It is maintained by the university but it is not a page on EHU's own domain, and it is undated; treat it as authoritative but re-check it before submitting.",
        ["ehuDocuments"]
      ),
    ],
    diplomaCgpa: {
      diploma: "unconfirmed",
      diplomaSummary: "No published diploma route",
      cgpaSummary: "Master's: 8/10 or 80% competitive score",
      facts: [
        fact("Bangladesh Bachelor's entry is published as HSC plus its transcript and SSC plus its transcript; the HSC is the named entry award. No numeric HSC GPA minimum is published for foreign qualifications.", ["ehuDocuments"]),
        fact("Master's entry is ranked, not thresholded on a CGPA alone: the competitive score is 0.6 × final diploma project grade plus 0.4 × average transcript grade, and must reach at least 8/10 or 80% of the applicant's own system maximum.", ["ehuMA"]),
        pending("how a Bangladesh Diploma-in-Engineering is treated, and whether a four-year vocational diploma can stand in for the HSC. EHU's country list names only HSC and SSC, and its admission rules address secondary and higher education without mentioning vocational diplomas.", ["ehuDocuments", "ehuBAPdf"]),
      ],
    },
    officialLinks: ["ehuAdmissions", "ehuCalendar", "ehuBA", "ehuMA", "ehuFees", "ehuDocuments"],
  },
];

/**
 * A photograph of the institution, plus where it came from.
 * `credit` and `sourceUrl` are required so an image can never ship onto the
 * public site without a record of its origin — see /credits.
 */
export type InstitutionPhoto = {
  /** Path under /public. */
  src: string;
  /** What the picture actually shows, for the alt text. */
  alt: string;
  /** Short named credit, e.g. "Wikimedia Commons". */
  credit: string;
  /** The page the picture was taken from. */
  sourceUrl: string;
};

export type Institution = University & {
  category: "university" | "college";
  /** Campus photograph. Optional so a missing image degrades to the monogram. */
  photo?: InstitutionPhoto;
  /** Verified English Test Alternatives profile (MOI / internal test / alternative certificates). */
  english: EnglishAlternatives;
  /** One-line OMPT summary, derived from the shared OMPT table (src/lib/ompt.ts). */
  omptSummary: string;
};

/**
 * Campus photographs, one per institution, keyed by the same slug.
 * Kept in one table beside the OMPT and English tables for the same reason:
 * the card, the profile banner and /credits all read from this single source,
 * so a picture can never appear on the site without its credit appearing too.
 */
export const institutionPhotos: Record<string, InstitutionPhoto> = {
  "vilnius-university": { src: "/images/institutions/vilnius-university.jpg", alt: "The Grand Courtyard of Vilnius University, its arcaded galleries and baroque tower", credit: "Wikimedia Commons", sourceUrl: "https://commons.wikimedia.org/wiki/File:The_Grand_Courtyard_of_Vilnius_University.Lithuania.jpg" },
  "vilnius-tech": { src: "/images/institutions/vilnius-tech.jpg", alt: "Aerial view of the VILNIUS TECH campus among pine forest outside Vilnius", credit: "Wikimedia Commons (via Wikipedia)", sourceUrl: "https://en.wikipedia.org/wiki/Vilnius_Gediminas_Technical_University" },
  "klaipeda-university": { src: "/images/institutions/klaipeda-university.jpg", alt: "Aerial view of Klaipėda University's red-brick campus", credit: "Dreamstime", sourceUrl: "https://dreamstime.com/photos-images/klaipeda-university.html" },
  "lithuanian-sports-university": { src: "/images/institutions/lithuanian-sports-university.jpg", alt: "The main building of the Lithuanian Sports University in Kaunas", credit: "teestaai.com", sourceUrl: "https://teestaai.com/universities/lithuania/kaunas/lithuanian-sports-university/" },
  "ism-university": { src: "/images/institutions/ism-university.jpg", alt: "ISM University's building in central Vilnius, the converted former post office", credit: "Wikimedia Commons (via Wikipedia)", sourceUrl: "https://en.wikipedia.org/wiki/File:ISM_University_Vilnius.jpg" },
  "vytautas-magnus-university": { src: "/images/institutions/vytautas-magnus-university.jpg", alt: "The main building of Vytautas Magnus University in Kaunas", credit: "Cultural Heritage Online", sourceUrl: "https://culturalheritageonline.com/places/vytautas-magnus-university-main-building/" },
  "lcc-international-university": { src: "/images/institutions/lcc-international-university.jpg", alt: "The main campus of LCC International University in Klaipėda", credit: "Wikimedia Commons (via Wikipedia)", sourceUrl: "https://en.wikipedia.org/wiki/File:Main_campus_of_LCC_International_University_in_Klaip%C4%97da,_Lithuania.jpg" },
  "vilnius-academy-of-arts": { src: "/images/institutions/vilnius-academy-of-arts.jpg", alt: "The main entrance of the Vilnius Academy of Arts", credit: "Wikimedia Commons", sourceUrl: "https://commons.wikimedia.org/wiki/Category:Vilnius_Art_Academy" },
  "kaunas-university-of-technology": { src: "/images/institutions/kaunas-university-of-technology.jpg", alt: "Student campus of Kaunas University of Technology", credit: "Wikimedia Commons (via Wikipedia)", sourceUrl: "https://en.wikipedia.org/wiki/File:Student_Campus_of_the_Kaunas_University_of_Technology_in_Kaunas,_Lithuania_in_2016.jpg" },
  "mykolas-romeris-university": { src: "/images/institutions/mykolas-romeris-university.jpg", alt: "The main building of Mykolas Romeris University in Vilnius", credit: "Wikimedia Commons", sourceUrl: "https://commons.wikimedia.org/wiki/Category:Mykolas_Romeris_University" },
  "kazimieras-simonavicius-university": { src: "/images/institutions/kazimieras-simonavicius-university.jpg", alt: "A Kazimieras Simonavičius University building in Vilnius", credit: "free-apply.com", sourceUrl: "https://free-apply.com/en/university/1044000010" },
  "european-humanities-university": { src: "/images/institutions/european-humanities-university.jpg", alt: "The European Humanities University building in central Vilnius", credit: "EHU (en.ehuniversity.lt)", sourceUrl: "https://en.ehuniversity.lt/about/" },
  "kauno-kolegija": { src: "/images/institutions/kauno-kolegija.jpg", alt: "A Kauno kolegija building in Kaunas", credit: "ilte.lt", sourceUrl: "https://ilte.lt/naujienos/47/atnaujinus-kauno-kolegijos-pastatus-gyvenimo-mokymosi-ir-darbo-salygos-pagerejo-daugiau-nei-900-bendromenes-nariu:1634" },
  "lithuania-business-college": { src: "/images/institutions/lithuania-business-college.jpg", alt: "The Lithuania Business College building in Klaipėda", credit: "LTVK (ltvk.lt)", sourceUrl: "https://ltvk.lt/en/" },
  "utenos-kolegija": { src: "/images/institutions/utenos-kolegija.jpg", alt: "Utenos kolegija on Utenio Square in Utena", credit: "Wikimedia Commons", sourceUrl: "https://commons.wikimedia.org/wiki/File:Utenos_kolegija,_Utenio_aik%C5%A1t%C4%97.JPG" },
  "smk-college": { src: "/images/institutions/smk-college.jpg", alt: "The SMK College of Applied Sciences campus in Vilnius", credit: "Go Vilnius", sourceUrl: "https://www.govilnius.lt/meet-in-vilnius/venue-finder/smk-college-of-applied-sciences" },
  "vilnius-business-college": { src: "/images/institutions/vilnius-business-college.jpg", alt: "The Vilnius Business College building", credit: "leaf.ge", sourceUrl: "https://leaf.ge/university/vilnius-business-college-lithuania/" },
  "vilnius-college-of-design": { src: "/images/institutions/vilnius-college-of-design.jpg", alt: "A Vilnius College of Design building", credit: "Wikimedia Commons", sourceUrl: "https://commons.wikimedia.org/wiki/Category:Vilnius_College_of_Design" },
  "vilniaus-kolegija": { src: "/images/institutions/vilniaus-kolegija.jpg", alt: "A Vilniaus kolegija (VIKO) building in Vilnius", credit: "VIKO (en.mdf.viko.lt)", sourceUrl: "https://en.mdf.viko.lt/frontpage/" },
  "klaipeda-state-college": { src: "/images/institutions/klaipeda-state-college.jpg", alt: "The Faculty of Social Sciences building of Klaipėdos valstybinė kolegija", credit: "Wikimedia Commons", sourceUrl: "https://commons.wikimedia.org/wiki/Category:Klaip%C4%97dos_valstybin%C4%97_kolegija" },
  "panevezys-college": { src: "/images/institutions/panevezys-college.jpg", alt: "Panevėžio kolegija in Panevėžys", credit: "panko.lt", sourceUrl: "https://panko.lt/" },
  "alytus-college": { src: "/images/institutions/alytus-college.jpg", alt: "The Alytaus kolegija building in Alytus", credit: "Wikimedia Commons", sourceUrl: "https://commons.wikimedia.org/wiki/File:Alytaus_kolegija.JPG" },
  "siauliai-state-college": { src: "/images/institutions/siauliai-state-college.jpg", alt: "Šiaulių valstybinė kolegija in Šiauliai", credit: "kurstoti.lt", sourceUrl: "https://www.kurstoti.lt/s/10219/siauliu-valstybine-kolegija-keiciasi-ir-atsinaujina" },
  "lithuanian-engineering-college": { src: "/images/institutions/lithuanian-engineering-college.jpg", alt: "The Lietuvos inžinerijos kolegija (LIK) building in Vilnius", credit: "ace2eu.eu", sourceUrl: "https://www.ace2eu.eu/lithuania-lik/" },
  "st-ignatius-of-loyola-college": { src: "/images/institutions/st-ignatius-of-loyola-college.jpg", alt: "St. Ignatius of Loyola College in Kaunas", credit: "kaunasin.lt", sourceUrl: "https://kaunasin.lt/en/study-in-kaunas/" },
  "kolpingo-kolegija": { src: "/images/institutions/kolpingo-kolegija.jpg", alt: "The Kolpingo kolegija building in Kaunas", credit: "Wikimedia Commons", sourceUrl: "https://commons.wikimedia.org/wiki/Category:Kolping_College" },
  "lithuanian-centre-for-social-sciences": { src: "/images/institutions/lithuanian-centre-for-social-sciences.jpg", alt: "A Lithuanian Centre for Social Sciences building in Vilnius", credit: "LCSS (lcss.lt)", sourceUrl: "https://lcss.lt/en/category/news-en/" },
};

function withEnglish<T extends University>(institution: T): T & { english: EnglishAlternatives; omptSummary: string; photo?: InstitutionPhoto } {
  return {
    ...institution,
    photo: institutionPhotos[institution.slug],
    omptSummary: omptSummary(institution.slug),
    english: englishAlternativesBySlug[institution.slug] ?? {
      moiAccepted: "unconfirmed",
      internalEnglishTest: { available: false },
      alternativeEnglishCertificates: [],
      englishRequirementNotes: "No English-alternative policy has been verified for this institution yet.",
      englishRequirementSource: "vuLanguage",
      englishRequirementVerifiedAt: "2026-11-16",
      englishRequirementStatus: "not_officially_confirmed",
    },
  };
}

export const institutions: Institution[] = [
  ...universities.map((university) => withEnglish({ ...university, category: "university" as const })),
  ...colleges.map((college) => withEnglish({ ...college, category: "college" as const })),
];

export const universityCount = universities.length;
export const collegeCount = colleges.length;

export const statusLabels: Record<Institution["status"], string> = {
  dates: "2027 dates published",
  partial: "Partially published",
  waiting: "2027 call pending",
  none: "Not a teaching college",
};

export function getInstitution(slug: string) {
  return institutions.find((institution) => institution.slug === slug);
}

export function getUniversity(slug: string) {
  return getInstitution(slug);
}

export const posterNotes: { title: string; body: string; slug?: string; source?: SourceKey }[] = [
  {
    title: "One name appears twice",
    body: "The poster lists Lithuania Business College as row 2 and again as row 12. They are the same institution, so this guide holds a single profile for it.",
    slug: "lithuania-business-college",
    source: "ltvkEnrol",
  },
  {
    title: "Alytus College no longer admits independently",
    body: "Kauno kolegija confirms that Alytus Higher Education Institution was reorganised and studies began at its Alytus Faculty from July 2024. Apply through Kauno kolegija.",
    slug: "kauno-kolegija",
    source: "alytus",
  },
  {
    title: "LCSS is a research institute, not a college",
    body: "LCSS describes itself as a national research centre for economics, sociology and law, running doctoral studies with partner universities. It has no bachelor or master intake of its own.",
    slug: "lithuanian-centre-for-social-sciences",
    source: "lcssAbout",
  },
];

/**
 * Privacy copy kept in one place so the notice, the application form and the
 * counsellor handover stay consistent.
 */
export const privacyFacts = {
  summary:
    "Go Abroad BD collects only what is needed to assess a Lithuanian university application and to contact the student about it. Records are held in a managed PostgreSQL database with row level security, documents sit in a private storage bucket, and nothing submitted through the form is published anywhere on this website.",
  collected: [
    "Name, date of birth, nationality, country of residence and address",
    "Email, mobile, WhatsApp and optional alternative number",
    "SSC, HSC, Diploma, Bachelor's or Master's results as entered by the student",
    "IELTS, PTE, TOEFL, Duolingo or other English test scores",
    "Preferred universities, programmes and intake",
    "Documents the student chooses to upload",
    "Optional background notes such as study gap or a previous visa refusal",
  ],
  protected: [
    "Public form submissions are validated and rate limited on the server",
    "Only signed staff sessions can read application records",
    "Documents live in a private bucket and open through 10-minute signed links",
    "The service-role key exists only on the server, never in browser code",
    "Student data is never written to public JSON files or static folders",
  ],
  retention: [
    "Active enquiries are kept while a September 2027 application is live",
    "Records are deleted on request by email or WhatsApp",
    "Uploaded documents can be removed without deleting the application",
    "Closed applications with no activity are reviewed for deletion annually",
  ],
  sections: [
    {
      title: "Who controls the data",
      body: [
        "Go Abroad BD is the data controller for the information submitted through this website. The research desk publishes university admission information; the counselling team handles student records.",
        "Contact for any privacy request: WhatsApp +880 1714 640238, or the email address used in your application correspondence.",
      ],
    },
    {
      title: "Why we process it",
      body: [
        "We process personal and academic information to assess eligibility against official university requirements, to advise on programme and university fit, to prepare and submit applications on your instruction, and to contact you about the progress of your application.",
        "We do not sell student data, we do not use it for advertising retargeting, and we do not publish it on this website.",
      ],
    },
    {
      title: "Legal basis and consent",
      body: [
        "Submission requires three separate consents: processing of personal information, contact about your admission, and secure storage of uploaded documents. All three are recorded with a timestamp.",
        "You can withdraw consent at any time by contacting us. Withdrawing consent for storage may end our ability to progress an application because universities require documentary evidence.",
      ],
    },
    {
      title: "Who can see a record",
      body: [
        "Only authorised Go Abroad BD administrators and counsellors with an active staff account can open an application. Access is enforced by database policies, not just by the interface.",
        "If we submit your application to a university, the receiving institution receives the documents it requires. We tell you which institution an application has been sent to.",
      ],
    },
    {
      title: "Document uploads",
      body: [
        "Uploads are restricted to PDF, JPG, PNG and WEBP files up to 10 MB. Files are stored in a private bucket; there is no public URL for any document.",
        "Staff open a document through a signed link that expires after ten minutes. Uploading a passport is optional at the enquiry stage.",
      ],
    },
    {
      title: "Your rights",
      body: [
        "You can ask for a copy of the information we hold, ask for corrections, ask us to delete a record, or ask us to stop contacting you.",
        "We aim to respond to any request within 14 days. Deletion removes the application, its academic rows, test results, preferences, notes and uploaded files.",
      ],
    },
    {
      title: "Retention",
      body: [
        "We keep an active enquiry while a September 2027 application is in progress. Applications that are closed with no activity are reviewed for deletion each year.",
        "Research pages on this site contain no student data at all — they are static editorial content with official source links.",
      ],
    },
  ],
} as const;
