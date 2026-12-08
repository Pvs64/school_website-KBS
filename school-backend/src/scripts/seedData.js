const { slugify } = require('../utils/sanitize');

const seedSiteSettings = {
  key: 'main',
  schoolName: 'KBS Public School',
  tagline: 'Excellence Through Innovation & Integrity',
  affiliationText: 'CBSE Affiliated',
  logo: {
    url: '/defaults/logo.png',
    publicId: '',
  },
  contact: {
    primaryPhone: '+91 80522 42453',
    secondaryPhone: '+91 99196 88800',
    emergencyPhone: '+91 99196 88800',
    email: 'info@kbsps.com',
    admissionsEmail: 'admissions@kbsps.com',
    adminEmail: 'admin@kbsps.com',
    adminHeadName: 'Mr. Amit Kumar Singh (Administrative Head)',
    addressLine1: 'Near Degree College, Gaura Hardo',
    addressLine2: 'Gaura Garhi',
    city: 'Raebareli',
    state: 'Uttar Pradesh',
    pincode: '229204',
    country: 'India',
    mapEmbedUrl:
      'https://www.google.com/maps/embed?pb=!1m10!1m8!1m3!1d559.9680338161256!2d81.17575592843443!3d26.039196400777964!3m2!1i1024!2i768!4f13.1!5e0!3m2!1sen!2sin!4v1766066265730!5m2!1sen!2sin',
    officeHours: [
      'Monday - Friday: 8:30 AM - 2:00 PM',
      'Saturday: 8:30 AM - 1:00 PM',
      'Sunday: Closed',
    ],
    footerHours: 'Mon-Sat: 8:00 AM - 1:00 PM',
  },
  socialLinks: {
    facebook: '',
    instagram: '',
    youtube: '',
    linkedin: '',
    twitter: '',
  },
  footer: {
    description:
      'KBS Public School is committed to holistic development and academic excellence.',
    copyrightText: 'KBS Public School. All rights reserved.',
    developerCredit: 'Website designed and developed by Praphull Vikram Singh',
  },
  homepage: {
    heroEyebrow: 'Welcome to KBS Public School',
    heroHeading: 'Shaping Future',
    heroHighlight: 'Leaders Since 2007',
    heroDescription:
      'Enter a realm of inspired learning at KBS Public School, where education goes beyond classrooms to nurture a thriving community of learners, dreamers, and achievers.',
    heroImages: [
      { url: '/defaults/hero-1.png', publicId: '', caption: 'Campus Overview' },
      { url: '/defaults/hero-2.jpg', publicId: '', caption: 'Student Learning' },
      { url: '/defaults/hero-3.jpg', publicId: '', caption: 'Classroom Engagement' },
      { url: '/defaults/hero-4.jpg', publicId: '', caption: 'Co-Curricular Activities' },
      { url: '/defaults/hero-5.jpg', publicId: '', caption: 'Sports & Grounds' },
      { url: '/defaults/hero-6.jpg', publicId: '', caption: 'School Community' },
    ],
    stats: [
      { value: '8000+', label: 'Students Passed', iconKey: 'users' },
      { value: '20+', label: 'Faculty Members', iconKey: 'award' },
      { value: '98%', label: 'Pass Rate', iconKey: 'graduation' },
      { value: '18', label: 'Years of Excellence', iconKey: 'globe' },
    ],
    features: [
      {
        title: 'Holistic Education',
        description: 'Balancing academics with co-curricular activities',
        iconKey: 'book',
      },
      {
        title: 'Modern Infrastructure',
        description: 'State-of-the-art labs and digital classrooms',
        iconKey: 'award',
      },
      {
        title: 'Inclusive Environment',
        description: 'A safe space where every student thrives.',
        iconKey: 'globe',
      },
      {
        title: 'Sports Excellence',
        description: 'Professional coaching in 15+ sports disciplines',
        iconKey: 'graduation',
      },
    ],
    amenities: [
      {
        title: 'Sports',
        description: 'Spacious grounds and facilities for multiple indoor & outdoor sports.',
        iconKey: 'map',
        colorKey: 'green',
      },
      {
        title: 'Sick Bay',
        description: 'On-campus medical room for first aid and basic emergencies.',
        iconKey: 'users',
        colorKey: 'rose',
      },
      {
        title: 'Transportation',
        description: 'Safe and reliable school buses and vans covering key routes for students.',
        iconKey: 'sparkles',
        colorKey: 'sky',
      },
      {
        title: 'Security',
        description: '24/7 campus surveillance and controlled entry for student safety.',
        iconKey: 'clock',
        colorKey: 'indigo',
      },
      {
        title: 'Canteen',
        description: 'Hygienic canteen serving healthy, nutritious meals and snacks.',
        iconKey: 'flag',
        colorKey: 'amber',
      },
      {
        title: 'Generator',
        description: 'Whole time light, fans and watercooler working.',
        iconKey: 'award',
        colorKey: 'emerald',
      },
    ],
    quickLinks: [
      {
        title: 'Admissions',
        description: 'Begin your journey with us',
        link: '/admissions',
        iconKey: 'graduation',
        colorKey: 'blue',
      },
      {
        title: 'Academics',
        description: 'Curriculum & programmes',
        link: '/academics',
        iconKey: 'book',
        colorKey: 'emerald',
      },
      {
        title: 'Events Calendar',
        description: 'Upcoming activities & dates',
        link: '/events',
        iconKey: 'calendar',
        colorKey: 'purple',
      },
      {
        title: 'Teachers',
        description: 'Meet our faculty',
        link: '/teachers',
        iconKey: 'users',
        colorKey: 'amber',
      },
    ],
    ctaTitle: 'Ready to Join Our Community?',
    ctaDescription:
      'Schedule a campus visit or apply online today. Our admissions team is ready to assist you.',
  },
  announcementBar: {
    enabled: true,
    label: 'IMPORTANT UPDATES',
    fallbackText: 'Admissions Open for 2026-27 Session | Classes Nursery to Class VIII',
    ctaText: 'Register Now',
    ctaLink: '/admissions',
  },
};

const seedAboutContent = {
  key: 'main',
  heroEyebrow: 'About KBS Public School',
  heroTitle: 'Nurturing Futures with',
  heroHighlight: 'Values & Excellence',
  heroDescription:
    'KBS Public School is dedicated to providing quality education that blends academic rigor with values, discipline and holistic growth in a safe and caring environment.',
  quickFacts: [
    { value: '8000+', label: 'Students Passed', iconKey: 'users' },
    { value: '20+', label: 'Faculty', iconKey: 'award' },
    { value: '18+', label: 'Years Experience', iconKey: 'star' },
    { value: '50+', label: 'Awards', iconKey: 'trending' },
  ],
  schoolIntroduction:
    'Established in 2007 in Gaura Garhi, Raebareli, KBS Public School has grown into a trusted center of foundational and middle-school learning, combining CBSE academic standards with character formation.',
  missionTitle: 'Our Mission',
  missionText:
    'To provide quality education that nurtures intellectual curiosity, develops critical thinking, and instills strong moral values. We are committed to creating global citizens who are academically excellent, socially responsible, and culturally rooted.',
  visionTitle: 'Our Vision',
  visionText:
    'To be the most preferred educational institution that empowers students to become confident, compassionate and capable individuals, ready to face the challenges of the 21st century while contributing positively to society and the nation.',
  historyTitle: 'Our Heritage & Journey',
  historyText:
    'Since its founding in 2007, KBS Public School has served thousands of families across Raebareli with dedicated faculty, modern labs, and a safe campus culture focused on every child.',
  coreValues: [
    {
      title: 'Academic Excellence',
      description:
        'We strive for the highest standards in education, encouraging students to achieve their full potential through innovative teaching and a strong curriculum.',
      stats: '95%',
      statsLabel: 'Pass Rate',
      iconKey: 'book',
      colorKey: 'blue',
    },
    {
      title: 'Holistic Development',
      description:
        'We focus on intellectual, emotional, social, physical and spiritual growth to nurture well-balanced individuals.',
      stats: '50+',
      statsLabel: 'Activities',
      iconKey: 'users',
      colorKey: 'purple',
    },
    {
      title: 'Character Building',
      description:
        'We instill strong moral values, ethics and leadership qualities to shape responsible citizens and future leaders.',
      stats: '100+',
      statsLabel: 'Leaders',
      iconKey: 'heart',
      colorKey: 'green',
    },
    {
      title: 'Innovation & Creativity',
      description:
        'We encourage creative thinking, problem-solving and innovative approaches to learning through modern practices.',
      stats: '5+',
      statsLabel: 'Innovation Labs',
      iconKey: 'sparkles',
      colorKey: 'amber',
    },
  ],
  infrastructureHighlights: [
    {
      title: 'Smart & Ventilated Classrooms',
      description: 'Bright, spacious classrooms equipped with audio-visual teaching aids.',
    },
    {
      title: 'Composite Science & Computer Labs',
      description: 'Hands-on STEM robotics, physics, chemistry, and computer workstations.',
    },
    {
      title: 'Safe Campus & Transport',
      description: 'CCTV surveillance, boundary security, and GPS-monitored transport routes.',
    },
  ],
  achievements: [
    {
      title: 'Green Campus Eco-Warrior Accreditation',
      year: '2025',
      description: 'Recognized for campus sustainability, kitchen garden, and water conservation.',
    },
    {
      title: 'District Science Exhibition Champions',
      year: '2025',
      description: 'Students won top honors in working STEM and renewable energy models.',
    },
  ],
  ctaTitle: 'Join Our Community of Learners',
  ctaDescription:
    "Discover how KBS Public School can help shape your child's future with excellence, values, and holistic development.",
};

const seedLeadership = [
  {
    roleLabel: "Manager's Message",
    designation: 'School Manager',
    name: 'Mr. Manish Vardhan Singh',
    photo: { url: '', publicId: '' },
    qualifications: 'Ph.D. in Education',
    experience: '20+ Years Experience',
    sinceLabel: 'Guiding KBS Public School',
    align: 'left',
    displayOrder: 1,
    isVisible: true,
    message:
      'At KBS Public School, our constant endeavor is to create an environment where every child feels valued, supported and inspired to excel. We believe in partnering with parents to ensure our students receive the best possible education and character formation.',
  },
  {
    roleLabel: "Chairperson's Message",
    designation: 'Chairperson',
    name: 'School Chairperson',
    photo: { url: '', publicId: '' },
    qualifications: 'MBA, Education Visionary',
    experience: '18+ Years Leadership',
    sinceLabel: 'Leading Education Since 2007',
    align: 'right',
    displayOrder: 2,
    isVisible: true,
    message:
      'Our vision is to build an institution that stands for integrity, excellence and compassion. We are committed to providing world-class infrastructure, a safe environment and opportunities that prepare students for the challenges of tomorrow.',
  },
  {
    roleLabel: "Principal's Message",
    designation: 'Principal',
    name: 'Ms. Saroj Singh',
    photo: { url: '', publicId: '' },
    qualifications: 'M.Ed.',
    experience: '15+ Years Leadership',
    sinceLabel: 'Academic & Pastoral Leadership',
    align: 'left',
    displayOrder: 3,
    isVisible: true,
    message:
      'Education at KBS Public School goes beyond textbooks. We focus on life skills, values and holistic development so that every child who walks through our gates leaves as a confident, responsible and compassionate individual.',
  },
];

const seedCommittees = [
  {
    name: 'Disciplinary Committee',
    iconKey: 'shield-check',
    colorKey: 'blue',
    displayOrder: 1,
    isActive: true,
    purpose: 'Maintaining discipline and fostering a positive school environment.',
    teachers: ['Mrs. Anjali Mehta', 'Mr. Rajesh Kumar'],
    responsibilities: [
      'Maintenance of discipline in the school environment.',
      'Ensuring students obey rules and regulations.',
      'Maintaining order, harmony and peaceful learning atmosphere.',
      'Facilitating personality and leadership development.',
      'Promoting and encouraging good behavior.',
    ],
    features: [
      'Rule enforcement and compliance monitoring.',
      'Character building and leadership programmes.',
      'Conflict resolution and mediation.',
      'Behavioral improvement initiatives.',
    ],
    scope: 'All students, staff and school community members.',
  },
  {
    name: 'POCSO Committee',
    iconKey: 'shield',
    colorKey: 'purple',
    displayOrder: 2,
    isActive: true,
    purpose: 'Protecting children from sexual offences in compliance with POCSO Act 2012.',
    teachers: ['Ms. Neha Singh', 'Dr. Arjun Patel'],
    responsibilities: [
      'Ensuring education in a safe and protective environment.',
      'Creating awareness about gender sensitivity and abuse prevention.',
      'Building synergy among parents, teachers and administration.',
      'Ensuring compliance with POCSO Act 2012.',
      'Taking appropriate action on reported cases.',
    ],
    features: [
      'Sexual abuse prevention and awareness.',
      'Safe environment creation.',
      'Immediate response protocols.',
      'Parent and teacher education programs.',
    ],
    scope: 'All children irrespective of gender, caste or creed.',
  },
  {
    name: 'Child Protection Committee',
    iconKey: 'alert-triangle',
    colorKey: 'amber',
    displayOrder: 3,
    isActive: true,
    purpose: 'Dealing sensitively with cases related to child protection and abuse.',
    teachers: ['Mrs. Sunita Reddy', 'Mr. Vikram Joshi'],
    responsibilities: [
      'Handling cases of child sexual abuse with confidentiality.',
      'Ensuring policies apply to teaching and non-teaching staff.',
      'Including drivers, aayas, conductors and housekeeping staff.',
      'Processing parent complaints through proper channels.',
      'Ensuring comprehensive child protection protocols.',
    ],
    features: [
      'Confidential complaint handling.',
      'Comprehensive staff coverage.',
      'Clear parent communication channels.',
      'Professional investigation procedures.',
    ],
    scope: 'All staff members and school community.',
  },
  {
    name: 'Safety Action Committee',
    iconKey: 'check-circle',
    colorKey: 'green',
    displayOrder: 4,
    isActive: true,
    purpose: 'Ensuring safety, emergency preparedness and risk management across campus.',
    teachers: ['Mr. Amit Sharma', 'Mrs. Priya Nair'],
    responsibilities: [
      'Ensuring a safe and protective educational environment.',
      'Creating conditions for overall child development.',
      'Building awareness about safety challenges and prevention.',
      'Coordinating emergency response and safety drills.',
      'Conducting regular safety audits and improvements.',
    ],
    features: [
      'Emergency response planning.',
      'Safety audit and compliance.',
      'Risk assessment and mitigation.',
      'Safety training and awareness programmes.',
    ],
    scope: 'Entire school premises and all activities.',
  },
];

const seedAcademicContent = {
  key: 'main',
  heroBadge: 'CBSE Affiliated Curriculum • NEP 2020 Aligned',
  heroTitle: 'Academic Excellence &',
  heroHighlight: 'Holistic Pedagogy',
  heroDescription:
    'At KBS Public School, education transcends rote memorization. We inspire intellectual curiosity, ethical character, scientific rigor, and emotional resilience from Nursery through Class VIII.',
  highlights: [
    { value: 'CBSE', label: 'Affiliation Standard' },
    { value: '25:1', label: 'Student-Teacher Ratio' },
    { value: '100%', label: 'Board Transition Rate' },
    { value: 'NEP 2020', label: 'Aligned Curriculum' },
  ],
  wings: [
    {
      id: 'pre-primary',
      title: 'Pre-Primary Wing',
      grades: 'Nursery, LKG & UKG',
      sections: ['A', 'B'],
      age: 'Age: 3 to 5 Years',
      tagline: 'Foundational Play & Exploration',
      description:
        'Focuses on sensory learning, phonetics, motor skills, social habits, and joyful storytelling in a warm, nurturing environment.',
      subjects: [
        'English Phonics & Rhymes',
        'Hindi Varnamala',
        'Number Concepts & Shapes',
        'Art & Craft',
        'Nature & EVS Basics',
        'Music & Movement',
      ],
      colorKey: 'amber',
    },
    {
      id: 'primary',
      title: 'Primary Wing',
      grades: 'Class I to Class V',
      sections: ['A', 'B', 'C'],
      age: 'Age: 6 to 10 Years',
      tagline: 'Foundational Literacy, Numeracy & Curiosity',
      description:
        'Builds solid linguistic fluency, mathematical logic, inquiry-based environmental awareness, and creative thinking aligned with NEP 2020.',
      subjects: [
        'English Language & Literature',
        'Hindi',
        'Mathematics & Mental Math',
        'Environmental Studies (EVS)',
        'Computer Basics',
        'General Knowledge',
        'Visual Arts & Physical Education',
      ],
      colorKey: 'blue',
    },
    {
      id: 'middle',
      title: 'Middle Wing',
      grades: 'Class VI to Class VIII',
      sections: ['A', 'B'],
      age: 'Age: 11 to 14 Years',
      tagline: 'Experiential Learning, STEM & Critical Thinking',
      description:
        'Prepares students for higher academic rigors with independent scientific experiments, coding, debate, multilingual mastery, and project research.',
      subjects: [
        'English',
        'Hindi',
        'Sanskrit (Third Language)',
        'Mathematics & Geometry',
        'Integrated Science (Physics, Chemistry, Biology)',
        'Social Science (History, Civics, Geography)',
        'Computer Science & Scratch/Python',
        'Moral Education & Sports',
      ],
      colorKey: 'purple',
    },
  ],
  methodologyTitle: 'Experiential & Concept-First Pedagogy',
  methodologyDescription:
    'Interactive classroom discussions, laboratory inquiry, peer collaboration, and continuous formative assessments help every student build genuine understanding.',
  facilities: [
    {
      iconKey: 'flask',
      title: 'Composite Science Lab',
      description:
        'Equipped with advanced microscopes, laboratory glassware, reagent kits, and demonstration equipment for hands-on experiments.',
    },
    {
      iconKey: 'laptop',
      title: 'Digital Computer & Robotics Center',
      description:
        'High-speed networked computer workstations, interactive smart boards, programming software, and STEM robotics kits.',
    },
    {
      iconKey: 'library',
      title: 'Central Library & Reading Lounge',
      description:
        "Over 5,000 carefully curated titles, children's encyclopedias, journals, storybooks, and dedicated quiet study corners.",
    },
    {
      iconKey: 'brain',
      title: 'Mathematics & Logic Lab',
      description:
        'Manipulatives, abacuses, geometric models, and Vedic math aids that make abstract calculations tactile and intuitive.',
    },
  ],
  evaluationTerms: [
    {
      term: 'Periodic Assessment I',
      timing: 'July - August',
      weight: '10% Weightage',
      details:
        'Unit tests, subject enrichment activities, notebook maintenance, and oral assessments.',
    },
    {
      term: 'Term I (Half-Yearly) Exams',
      timing: 'September - October',
      weight: '40% Weightage',
      details:
        'Comprehensive written evaluation covering the first semester syllabus with practical assessments.',
    },
    {
      term: 'Periodic Assessment II',
      timing: 'December - January',
      weight: '10% Weightage',
      details: 'Project presentations, mental aptitude tests, and mid-term concept checks.',
    },
    {
      term: 'Annual Examination (Term II)',
      timing: 'February - March',
      weight: '40% Weightage',
      details:
        'Final cumulative exams assessing holistic mastery, theoretical clarity, and practical skills.',
    },
  ],
  achievements: [
    {
      title: 'Ramanujan Math Olympiad Medalists',
      year: '2025',
      description: '40+ state-level medalists mentored across primary and middle grades.',
    },
    {
      title: 'National Junior Coding Hackathon',
      year: '2024',
      description: 'Middle school robotics and coding team secured 2nd prize nationally.',
    },
  ],
  calendarSummary:
    'Academic session runs April through March with two major terms, periodic assessments, scheduled PTMs, and co-curricular weeks.',
  documents: [],
  faqs: [
    {
      q: 'What board curriculum does KBS Public School follow?',
      a: 'KBS Public School follows the national CBSE curriculum integrated with National Education Policy (NEP) 2020 pedagogical guidelines, emphasizing experiential learning and skill building.',
    },
    {
      q: 'What is the student-teacher ratio in classrooms?',
      a: 'We maintain an optimal ratio of approximately 25:1 to ensure personalized attention, individual doubt-clearing, and close pastoral care for every child.',
    },
    {
      q: 'Are regular remedial classes available for students needing extra support?',
      a: 'Yes. Dedicated remedial and concept-clearing sessions are conducted during zero-periods and Saturday mornings without any extra tuition fees.',
    },
    {
      q: 'How are parents informed about academic progress?',
      a: 'Through formal quarterly Parent-Teacher Meetings (PTMs), regular school diary notices, SMS alerts, and detailed diagnostic progress report cards.',
    },
  ],
};

const seedAdmissionContent = {
  key: 'main',
  academicYear: '2026-27',
  heroBadge: 'Admissions 2026-27',
  heroTitle: 'Begin Your Journey',
  heroHighlight: 'With Excellence',
  heroDescription:
    'Join KBS Public School, where we nurture young minds with values, academic excellence, and holistic development in a safe and caring environment.',
  heroStats: [
    { label: 'Pre-Nursery to Class VIII', value: 'All Classes', iconKey: 'users' },
    { label: 'Academic Year', value: '2026-27', iconKey: 'calendar' },
    { label: 'CBSE Affiliated School', value: 'Govt. Recognised', iconKey: 'award' },
    { label: 'Student Success', value: '98%', iconKey: 'graduation' },
  ],
  steps: [
    {
      step: '01',
      title: 'Inquiry & Registration',
      description:
        'Complete the inquiry form or contact the school. Prospectus sale and registration from 8:30 AM to 1:00 PM.',
      colorKey: 'blue',
      details: ['Online/Offline inquiry form', 'Prospectus collection', 'Initial registration'],
    },
    {
      step: '02',
      title: 'Application Form',
      description:
        'Fill and submit one admission form per child with accurate details and class preference.',
      colorKey: 'purple',
      details: ['Complete application form', 'Attach required documents', 'Submit within deadline'],
    },
    {
      step: '03',
      title: 'Document Verification',
      description:
        'Submit the filled prospectus within 3 working days along with all required documents.',
      colorKey: 'green',
      details: ['Original document verification', 'Photocopy submission', 'Medical records check'],
    },
    {
      step: '04',
      title: 'Assessment Process',
      description:
        'Assessment as per CBSE norms through interaction / observation / test (class-wise).',
      colorKey: 'amber',
      details: ['Skill assessment', 'Parent interaction', 'Academic evaluation'],
    },
    {
      step: '05',
      title: 'Selection & Admission',
      description:
        'Shortlisted candidates list displayed on school notice board. Complete admission formalities if selected.',
      colorKey: 'red',
      details: ['Selection list publication', 'Fee payment', 'Document finalization'],
    },
    {
      step: '06',
      title: 'Orientation & Joining',
      description:
        'Report on the joining date with ID card, complete uniform, books and stationery.',
      colorKey: 'indigo',
      details: ['Parent orientation', 'Uniform collection', 'School tour'],
    },
  ],
  classGroups: [
    {
      title: 'Foundational Years',
      colorKey: 'blue',
      classes: [
        { name: 'Pre-Nursery', age: '2.5+ Years' },
        { name: 'Nursery', age: '3+ Years' },
        { name: 'Preparatory', age: '4+ Years' },
      ],
      features: ['Play-based learning', 'Basic literacy', 'Social skills'],
    },
    {
      title: 'Primary (I-V)',
      colorKey: 'purple',
      classes: [
        { name: 'Class I', age: '5.5+ Years' },
        { name: 'Class II', age: '6.5+ Years' },
        { name: 'Class III', age: '7.5+ Years' },
        { name: 'Class IV', age: '8.5+ Years' },
        { name: 'Class V', age: '9.5+ Years' },
      ],
      features: ['Concept building', 'Language skills', 'Basic mathematics'],
    },
    {
      title: 'Middle (VI-VIII)',
      colorKey: 'green',
      classes: [
        { name: 'Class VI', age: '10.5+ Years' },
        { name: 'Class VII', age: '11.5+ Years' },
        { name: 'Class VIII', age: '12.5+ Years' },
      ],
      features: ['Subject specialization', 'Project work', 'Skill development'],
    },
  ],
  documentSections: [
    {
      title: 'Mandatory Documents',
      colorKey: 'blue',
      priority: 'Required at time of admission',
      items: [
        'Original Birth Certificate with certified photocopy (Municipal / Local body)',
        'Transfer Certificate for Class II upwards from previous school',
        'Previous academic records / report cards (where applicable)',
        'Recent passport size photographs of child and parents (4 each)',
        'Address proof (Aadhar Card, utility bill, rent agreement, etc.)',
        'Caste / Category certificate for reservation (if applicable)',
      ],
    },
    {
      title: 'Medical Records',
      colorKey: 'green',
      priority: 'For health and safety records',
      items: [
        'Immunization record as per national schedule',
        'Blood group certificate',
        "Any medical reports relevant to child's health",
        'Disability certificate (if applicable)',
      ],
    },
    {
      title: 'Additional Documents',
      colorKey: 'purple',
      priority: 'Optional but recommended',
      items: [
        'Income certificate (for scholarship)',
        'Previous school leaving certificate',
        'Extra-curricular achievement certificates',
      ],
    },
  ],
  ageCriteria: [
    { className: 'Nursery', dobFrom: '01/04/2022', dobTo: '31/03/2023', age: '3+ Years', status: 'Open' },
    { className: 'LKG', dobFrom: '01/04/2021', dobTo: '31/03/2022', age: '4+ Years', status: 'Open' },
    { className: 'UKG', dobFrom: '01/04/2020', dobTo: '31/03/2021', age: '5+ Years', status: 'Open' },
    { className: 'Class I', dobFrom: '01/04/2019', dobTo: '31/03/2020', age: '6+ Years', status: 'Open' },
    { className: 'Class II', dobFrom: '01/04/2018', dobTo: '31/03/2019', age: '7+ Years', status: 'Open' },
    { className: 'Class III', dobFrom: '01/04/2017', dobTo: '31/03/2018', age: '8+ Years', status: 'Open' },
    { className: 'Class IV', dobFrom: '01/04/2016', dobTo: '31/03/2017', age: '9+ Years', status: 'Limited' },
    { className: 'Class V', dobFrom: '01/04/2015', dobTo: '31/03/2016', age: '10+ Years', status: 'Limited' },
    { className: 'Class VI', dobFrom: '01/04/2014', dobTo: '31/03/2015', age: '11+ Years', status: 'Open' },
    { className: 'Class VII', dobFrom: '01/04/2013', dobTo: '31/03/2014', age: '12+ Years', status: 'Open' },
    { className: 'Class VIII', dobFrom: '01/04/2012', dobTo: '31/03/2013', age: '13+ Years', status: 'Open' },
  ],
  showFees: true,
  feeCategories: [
    {
      category: 'One-Time Fees',
      colorKey: 'blue',
      items: [
        { name: 'Registration Fee', amount: '₹1,000', description: 'Non-refundable' },
        { name: 'Admission Fee', amount: '₹35,000', description: 'One-time payment' },
        { name: 'Security Deposit', amount: '₹10,000', description: 'Refundable' },
      ],
    },
    {
      category: 'Annual Charges',
      colorKey: 'purple',
      items: [
        { name: 'Annual Fee', amount: '₹25,000', description: 'Per academic year' },
        { name: 'Development Fee', amount: '₹15,000', description: 'Infrastructure' },
        { name: 'Lab Fee', amount: '₹5,000', description: 'Science & Computer' },
      ],
    },
    {
      category: 'Quarterly Tuition',
      colorKey: 'green',
      items: [
        { name: 'Primary (I-V)', amount: '₹12,000', description: 'Per quarter' },
        { name: 'Middle (VI-VIII)', amount: '₹15,000', description: 'Per quarter' },
      ],
    },
    {
      category: 'Additional Services',
      colorKey: 'amber',
      items: [
        { name: 'Transport (0-5 km)', amount: '₹2,500', description: 'Monthly' },
        { name: 'Transport (6-20 km)', amount: '₹3,500', description: 'Monthly' },
        { name: 'Co-curricular', amount: '₹1,000', description: 'Monthly' },
      ],
    },
  ],
  importantDates: [
    { event: 'Admission Registration Starts', date: 'January 15, 2026', status: 'Open' },
    { event: 'Prospectus Submission Window', date: 'February 01 - March 15, 2026', status: 'Open' },
    { event: 'Parent & Child Interaction', date: 'March 18 - 22, 2026', status: 'Upcoming' },
    { event: 'Selected Candidates Merit List', date: 'March 26, 2026', status: 'Upcoming' },
    { event: 'Fee Deposit & Confirmation', date: 'March 27 - 31, 2026', status: 'Upcoming' },
    { event: 'New Academic Session Begins', date: 'April 06, 2026', status: 'Upcoming' },
  ],
  notices: [
    {
      title: 'Admissions Open for 2026-27',
      body: 'Registrations are open for Nursery through Class VIII. Apply online or visit the school office.',
      date: '2026-02-15',
    },
  ],
  documents: [],
  enquiryContactText:
    'Visit the school office Monday to Saturday between 8:30 AM and 1:30 PM or submit an online admission enquiry below.',
};

const seedEvents = [
  {
    title: 'Annual Cultural Fest Tarang',
    slug: slugify('Annual Cultural Fest Tarang 2025'),
    description:
      'A dazzling evening of classical Kathak, folk dances, patriotic choruses, drama, and instrumental musical renditions by the talented students of KBS.',
    eventDate: new Date('2025-12-14T16:00:00.000Z'),
    timeLabel: '4:00 PM - 7:30 PM',
    venue: 'KBS Main Auditorium',
    category: 'Celebration',
    status: 'completed',
    highlight: true,
    isPublished: true,
    isFeatured: false,
    linkedAlbumSlug: 'annual-cultural-fest-tarang-2025',
  },
  {
    title: 'Republic Day Celebration & Merit Awards',
    slug: slugify('Republic Day Celebration Merit Awards 2026'),
    description:
      'Patriotic flag hoisting ceremony, march past, cultural performances, and distribution of merit certificates across all grades.',
    eventDate: new Date('2026-01-26T08:30:00.000Z'),
    timeLabel: '8:30 AM - 11:30 AM',
    venue: 'School Assembly Ground',
    category: 'Celebration',
    status: 'completed',
    highlight: true,
    isPublished: true,
    isFeatured: false,
    linkedAlbumSlug: 'republic-day-independence-day-ceremonies',
  },
  {
    title: 'Annual Sports Meet',
    slug: slugify('Annual Sports Meet 2025'),
    description:
      'Over 400 students participated in track sprints, long jump, tug-of-war, and inter-house relay championships.',
    eventDate: new Date('2025-11-20T09:00:00.000Z'),
    timeLabel: '9:00 AM - 3:00 PM',
    venue: 'KBS Sports Ground',
    category: 'Sports',
    status: 'completed',
    highlight: true,
    isPublished: true,
    isFeatured: false,
    linkedAlbumSlug: 'annual-sports-meet-2025',
  },
  {
    title: "Inter-School Science & Innovation Fair 'Vigyan Mela'",
    slug: slugify('Vigyan Mela Science Fair 2026'),
    description:
      'Students from Classes IV to VIII present working models on renewable energy, smart agriculture, and robotics.',
    eventDate: new Date('2026-12-19T10:00:00.000Z'),
    timeLabel: '10:00 AM - 2:00 PM',
    venue: 'Science Block & Auditorium',
    category: 'Academic',
    status: 'upcoming',
    highlight: true,
    isPublished: true,
    isFeatured: true,
    registrationInfo: 'Open to all enrolled students from Classes IV-VIII. Parents warmly invited.',
    linkedAlbumSlug: 'science-innovation-fair-vigyan-mela',
  },
  {
    title: 'Winter Parent-Teacher Meeting (PTM)',
    slug: slugify('Winter Parent Teacher Meeting 2026'),
    description:
      'One-on-one academic progress review and counseling session with class teachers for Nursery to Class VIII.',
    eventDate: new Date('2026-12-26T09:00:00.000Z'),
    timeLabel: '9:00 AM - 12:30 PM',
    venue: 'Respective Classrooms',
    category: 'PTM',
    status: 'upcoming',
    highlight: false,
    isPublished: true,
    isFeatured: false,
  },
  {
    title: 'Annual Examination & Result Declaration',
    slug: slugify('Annual Examination Result 2027'),
    description:
      'Annual academic result declaration and prize distribution ceremony for merit holders.',
    eventDate: new Date('2027-03-14T10:00:00.000Z'),
    timeLabel: '10:00 AM - 1:00 PM',
    venue: 'Main Auditorium',
    category: 'Ceremony',
    status: 'upcoming',
    highlight: true,
    isPublished: true,
    isFeatured: true,
  },
];

module.exports = {
  seedSiteSettings,
  seedAboutContent,
  seedLeadership,
  seedCommittees,
  seedAcademicContent,
  seedAdmissionContent,
  seedEvents,
};
