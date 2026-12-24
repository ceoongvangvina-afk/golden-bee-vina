import type {
  BusinessLineRegistration,
  CompanyProfile,
  FaqItem,
  ProcessStep,
  ServiceModule,
} from '../types/company.types';

/**
 * Verified public corporate data sourced strictly from the company's official
 * enterprise registration dossier. Sensitive personal PII (national ID, DOB,
 * personal residency, and accounting officer personal details) is intentionally excluded.
 */
export const COMPANY_PROFILE: CompanyProfile = {
  shortName: 'GOLDEN BEE',
  vietnameseLegalName: 'CÔNG TY TNHH GIẢI PHÁP DOANH NGHIỆP ONG VÀNG VINA',
  englishLegalName: 'GOLDEN BEE VINA BUSINESS SOLUTIONS COMPANY LIMITED',
  chineseLegalName: '金蜂维纳企业解决方案有限公司',
  legalForm: {
    vi: 'Công ty Trách nhiệm hữu hạn Một thành viên',
    en: 'One-Member Limited Liability Company',
    zh: '一人有限责任公司',
  },
  charterCapitalDisplay: {
    vi: '2.000.000.000 VNĐ',
    en: 'VND 2,000,000,000',
    zh: '2,000,000,000 越南盾',
  },
  charterCapitalNote: {
    vi: 'Hai tỷ đồng · 100% vốn tư nhân',
    en: 'Two Billion VND · 100% Private Capital',
    zh: '二十亿越南盾 · 100% 民营资本',
  },
  legalRepresentativeName: 'Đinh Tiến Triều',
  legalRepresentativeRole: {
    vi: 'Giám đốc · Người đại diện theo pháp luật',
    en: 'Director · Legal Representative',
    zh: '总经理 · 法定代表人',
  },
  address: {
    vi: 'Thửa đất LK6-01, Tái Định Cư Long Đức, Xã Bình An, TP Đồng Nai, Việt Nam',
    en: 'Plot LK6-01, Long Duc Resettlement Area, Binh An Commune, Dong Nai, Vietnam',
    zh: '越南同奈省平安社隆德安置区 LK6-01 地块',
  },
  locality: 'Xã Bình An, Khu Tái Định Cư Long Đức',
  region: 'Đồng Nai',
  countryCode: 'VN',
  phoneDisplay: '0858 456 868',
  phoneHref: 'tel:+84858456868',
  phoneE164: '+84-858-456-868',
  email: 'ceoongvangvina@gmail.com',
  emailHref: 'mailto:ceoongvangvina@gmail.com',
  googleMapsUrl:
    'https://www.google.com/maps/search/?api=1&query=T%C3%A1i+%C4%90%E1%BB%8Bnh+C%C6%B0+Long+%C4%90%E1%BB%A9c%2C+X%C3%A3+B%C3%ACnh+An%2C+%C4%90%E1%BB%93ng+Nai',
  businessLines: [
    {
      vsicCode: '7810',
      isPrimary: true,
      isActive: true,
      officialName: {
        vi: 'Hoạt động của các trung tâm giới thiệu việc làm',
        en: 'Activities of Employment Placement Agencies',
        zh: '职业介绍与就业服务机构业务',
      },
      description: {
        vi: 'Dịch vụ cốt lõi hiện hành của Golden Bee Vina: kết nối trực tiếp, minh bạch và đúng tiêu chí giữa doanh nghiệp tuyển dụng và người lao động tại các khu công nghiệp Hồ Chí Minh, Bình Dương, Đồng Nai.',
        en: 'Golden Bee Vina’s active flagship service: direct, transparent, criteria-driven employment placement connecting recruiting enterprises and qualified candidates across industrial zones in Ho Chi Minh City, Binh Duong, and Dong Nai.',
        zh: '金蜂维纳当前核心主营业务：面向越南胡志明市、平阳省及同奈省各大工业区，为用工企业与求职者提供直接、透明、精准匹配的职业介绍与人才对接服务。',
      },
      modules: [
        {
          id: 'industrial-workforce',
          indexCode: '01',
          icon: 'factory',
          title: {
            vi: 'Giới Thiệu Lao Động Sản Xuất & Kỹ Thuật Nhà Xưởng',
            en: 'Industrial Production & Technical Workforce Placement',
            zh: '工厂生产与技术工人招聘对接',
          },
          shortTitle: {
            vi: 'Lao Động Nhà Xưởng',
            en: 'Industrial Workforce',
            zh: '工厂与技术人才',
          },
          summary: {
            vi: 'Kết nối nguồn lao động phổ thông, công nhân vận hành dây chuyền và kỹ thuật viên đáp ứng đúng yêu cầu ca làm việc, tay nghề và kỷ luật an toàn tại các nhà máy.',
            en: 'Connecting production operators, assembly workers, and factory technicians aligned with shift schedules, technical proficiency, and workplace safety standards.',
            zh: '精准对接普工、产线操作员及设备技术员，满足制造工厂在班次安排、操作技能与安全生产纪律方面的用工需求。',
          },
          targetAudience: {
            vi: 'Nhà máy sản xuất, xưởng lắp ráp, kho vận và doanh nghiệp FDI tại các khu công nghiệp Hồ Chí Minh, Bình Dương, Đồng Nai',
            en: 'Manufacturing plants, assembly workshops, warehouses, and FDI enterprises across industrial zones in Ho Chi Minh City, Binh Duong, and Dong Nai',
            zh: '位于胡志明市、平阳省及同奈省工业区的制造工厂、装配车间、仓储物流与外资（FDI）企业',
          },
          deliverables: {
            vi: [
              'Tiếp nhận yêu cầu số lượng, ca kíp và tiêu chuẩn sức khỏe / tay nghề của nhà máy',
              'Sàng lọc hồ sơ ứng viên phù hợp khu công nghiệp tại Hồ Chí Minh, Bình Dương, Đồng Nai',
              'Điều phối ứng viên tham gia phỏng vấn trực tiếp nhanh gọn, minh bạch',
            ],
            en: [
              'Capture exact headcount, shift structure, and skill requirements from hiring plants',
              'Pre-screen candidate profiles aligned with industrial zones across HCMC, Binh Duong, and Dong Nai',
              'Coordinate direct, transparent on-site or online interview schedules',
            ],
            zh: [
              '对接工厂用工人数、排班制度及技能/健康标准要求',
              '筛选匹配胡志明市、平阳省、同奈省各工业区工作地点的候选人简历',
              '高效协调并安排透明、直接的现场或线上面试',
            ],
          },
        },
        {
          id: 'corporate-management',
          indexCode: '02',
          icon: 'briefcase',
          title: {
            vi: 'Tuyển Dụng Nhân Sự Văn Phòng, Chuyên Viên & Quản Lý',
            en: 'Office, Specialist & Management Recruitment',
            zh: '企业办公、专员及管理岗位推荐',
          },
          shortTitle: {
            vi: 'Văn Phòng & Quản Lý',
            en: 'Office & Management',
            zh: '办公与管理岗位',
          },
          summary: {
            vi: 'Tìm kiếm và giới thiệu nhân sự khối hành chính, điều phối sản xuất, kế hoạch, thông dịch và quản lý tuyến đầu phù hợp văn hóa vận hành của từng doanh nghiệp.',
            en: 'Sourcing and introducing administrative staff, production coordinators, planners, interpreters, and front-line supervisors matched to each company’s operating culture.',
            zh: '为企业推荐行政办公、生产协调、计划跟单、多语种翻译及基层主管等岗位人才，契合企业管理文化。',
          },
          targetAudience: {
            vi: 'Doanh nghiệp nội địa và doanh nghiệp có vốn đầu tư nước ngoài cần nhân sự vận hành & song ngữ',
            en: 'Domestic companies and FDI enterprises seeking operational staff and multilingual talent',
            zh: '需要运营专员及越/英/中多语种沟通人才的本地与外资企业',
          },
          deliverables: {
            vi: [
              'Phân tích mô tả công việc (JD), yêu cầu ngoại ngữ và kinh nghiệm thực tế',
              'Đánh giá sơ bộ năng lực chuyên môn và mục tiêu gắn bó của ứng viên',
              'Đề xuất danh sách ứng viên chọn lọc giúp rút ngắn thời gian tuyển dụng cho HR',
            ],
            en: [
              'Analyze job descriptions (JD), language criteria, and practical experience',
              'Evaluate functional capability and long-term role alignment',
              'Present curated candidate shortlists to shorten HR hiring cycles',
            ],
            zh: [
              '梳理岗位职责（JD）、语言要求与实操经验标准',
              '初步评估候选人专业能力及长期稳定就业意向',
              '提交精选候选人名单，帮助企业 HR 缩短招聘周期',
            ],
          },
        },
        {
          id: 'candidate-matching',
          indexCode: '03',
          icon: 'userCheck',
          title: {
            vi: 'Tư Vấn Hồ Sơ & Kết Nối Việc Làm Cho Người Lao Động',
            en: 'Candidate Consultation & Career Matching',
            zh: '求职咨询与精准就业匹配服务',
          },
          shortTitle: {
            vi: 'Kết Nối Ứng Viên',
            en: 'Candidate Matching',
            zh: '求职就业匹配',
          },
          summary: {
            vi: 'Hỗ trợ người tìm việc tiếp cận thông tin tuyển dụng rõ ràng về vị trí, địa điểm và môi trường làm việc, giúp lựa chọn công việc đúng năng lực và ổn định lâu dài.',
            en: 'Guiding job seekers with clear role expectations, workplace locations, and requirements so candidates step into stable roles matching their real strengths.',
            zh: '为求职者提供清晰的岗位职责、工作地点与入职要求说明，协助匹配发挥所长且稳定发展的就业机会。',
          },
          targetAudience: {
            vi: 'Người lao động phổ thông, kỹ thuật viên, sinh viên mới ra trường và nhân sự tìm việc tại các KCN Hồ Chí Minh, Bình Dương, Đồng Nai',
            en: 'General workers, skilled technicians, recent graduates, and professionals seeking jobs across HCMC, Binh Duong, and Dong Nai industrial zones',
            zh: '在胡志明市、平阳省及同奈省工业区寻找稳定工作的普工、技术工人、应届毕业生及职场人士',
          },
          deliverables: {
            vi: [
              'Tiếp nhận hồ sơ, kinh nghiệm và nguyện vọng khu vực / thời gian làm việc',
              'Tư vấn chuẩn bị thông tin phỏng vấn và định hướng vị trí phù hợp tay nghề',
              'Giới thiệu trực tiếp tới doanh nghiệp có nhu cầu tuyển dụng tương ứng',
            ],
            en: [
              'Collect work history, skill profiles, and preferred locations or shift options',
              'Advise on interview readiness and role alignment based on hands-on strengths',
              'Connect candidates directly with matching employer openings',
            ],
            zh: [
              '登记求职者工作经历、技能专长及期望工作区域与班次',
              '提供面试沟通建议与贴合个人技能的岗位方向指引',
              '直接引荐至有相应招聘需求的合作企业',
            ],
          },
        },
        {
          id: 'employer-coordination',
          indexCode: '04',
          icon: 'handshake',
          title: {
            vi: 'Phối Hợp & Điều Phối Quy Trình Tuyển Dụng Doanh Nghiệp',
            en: 'Employer Hiring Coordination & Scheduling',
            zh: '企业招聘流程协同与面试统筹',
          },
          shortTitle: {
            vi: 'Điều Phối Tuyển Dụng',
            en: 'Hiring Coordination',
            zh: '招聘流程协同',
          },
          summary: {
            vi: 'Đồng hành sát sao cùng phòng nhân sự doanh nghiệp từ bước chuẩn hóa tiêu chí đầu vào đến tổ chức phỏng vấn và theo dõi tiến độ nhận việc của ứng viên.',
            en: 'Working alongside internal HR teams from intake alignment through interview scheduling and candidate onboarding follow-through.',
            zh: '紧密配合企业人力资源部门，从前期用工标准确认到面试排期组织及入职跟进全程协同。',
          },
          targetAudience: {
            vi: 'Ban giám đốc, quản lý nhà xưởng và bộ phận nhân sự (HR) cần tối ưu quy trình tiếp nhận ứng viên',
            en: 'Directors, plant managers, and HR teams streamlining candidate intake and interviewing',
            zh: '希望提升候选人对接与面试效率的企业管理层、厂长及 HR 团队',
          },
          deliverables: {
            vi: [
              'Chuẩn hóa tiêu chí tuyển dụng giúp giảm tỷ lệ hồ sơ không phù hợp',
              'Điều phối lịch hẹn phỏng vấn tập trung, cập nhật trạng thái ứng viên kịp thời',
              'Hỗ trợ giao tiếp linh hoạt bằng Tiếng Việt, Tiếng Anh và Tiếng Trung cho đối tác FDI',
            ],
            en: [
              'Standardize screening criteria to minimize mismatched applications',
              'Coordinate structured interview slots with timely candidate status updates',
              'Support smooth communication in Vietnamese, English, and Chinese for FDI partners',
            ],
            zh: [
              '规范初筛评估标准，减少不匹配简历带来的沟通成本',
              '统一协调面试时间安排，及时反馈候选人跟进进度',
              '提供越南语、英语及中文三语沟通支持，助力外资企业高效对接',
            ],
          },
        },
      ],
    },
  ],
};

export function getActiveBusinessLines(): readonly BusinessLineRegistration[] {
  return COMPANY_PROFILE.businessLines.filter((line) => line.isActive);
}

export function getPrimaryBusinessLine(): BusinessLineRegistration {
  const primary = COMPANY_PROFILE.businessLines.find((line) => line.isPrimary && line.isActive);
  if (!primary) {
    throw new Error('Primary active business line configuration is missing.');
  }
  return primary;
}

export function getActiveServiceModules(): readonly ServiceModule[] {
  return getActiveBusinessLines().flatMap((line) => line.modules);
}

export const PROCESS_STEPS: readonly ProcessStep[] = [
  {
    id: 'intake',
    stepNumber: '01',
    gearIndex: 0,
    title: {
      vi: 'Trao đổi nhu cầu',
      en: 'Share your needs',
      zh: '沟通需求',
    },
    subtitle: {
      vi: 'Nhanh gọn, rõ ràng',
      en: 'Simple and clear',
      zh: '清晰直白',
    },
    description: {
      vi: 'Doanh nghiệp cho biết vị trí cần tuyển, mức lương và ca làm; người tìm việc chia sẻ kinh nghiệm và công việc mong muốn.',
      en: 'Employers share open roles, pay, and shifts; job seekers tell us their experience and preferred jobs.',
      zh: '企业说明招聘岗位、薪资与班次；求职者告知个人经验与意向岗位。',
    },
  },
  {
    id: 'screening',
    stepNumber: '02',
    gearIndex: 1,
    title: {
      vi: 'Lọc hồ sơ phù hợp',
      en: 'Shortlist the right fit',
      zh: '精准初筛',
    },
    subtitle: {
      vi: 'Đúng người, gần nơi làm',
      en: 'Right skills, right location',
      zh: '人岗相符、就近匹配',
    },
    description: {
      vi: 'Golden Bee chọn sẵn ứng viên đúng tay nghề và thuận tiện đi lại tại các KCN Hồ Chí Minh, Bình Dương, Đồng Nai để hai bên không tốn thời gian chờ đợi.',
      en: 'Golden Bee pre-screens candidates with the right skills and convenient commutes across HCMC, Binh Duong, and Dong Nai industrial zones so neither side wastes time.',
      zh: '金蜂维纳提前筛选技能对口、通勤便利于胡志明市、平阳省及同奈省工业区的候选人，节省双方时间。',
    },
  },
  {
    id: 'placement',
    stepNumber: '03',
    gearIndex: 2,
    title: {
      vi: 'Phỏng vấn & đi làm',
      en: 'Interview & start work',
      zh: '直面入职',
    },
    subtitle: {
      vi: 'Minh bạch đến ngày nhận việc',
      en: 'Clear through day one',
      zh: '透明跟进到岗',
    },
    description: {
      vi: 'Sắp xếp gặp mặt trực tiếp, trao đổi rõ ràng chế độ làm việc và đồng hành cùng ứng viên đến khi ổn định công việc mới.',
      en: 'We schedule direct interviews, keep employment terms transparent, and stay in touch until onboarding goes smoothly.',
      zh: '安排直接面试，确保待遇清晰透明，并持续跟进直至顺利稳定上岗。',
    },
  },
];

export const FAQ_ITEMS: readonly FaqItem[] = [
  {
    id: 'core-service',
    question: {
      vi: 'Golden Bee Vina hiện cung cấp dịch vụ gì?',
      en: 'What service does Golden Bee Vina currently provide?',
      zh: '金蜂维纳目前提供什么核心服务？',
    },
    answer: {
      vi: 'Golden Bee tập trung vào hoạt động giới thiệu việc làm, kết nối nhân sự sản xuất, kỹ thuật, văn phòng và quản lý cho doanh nghiệp cùng người lao động tại các khu công nghiệp Hồ Chí Minh, Bình Dương, Đồng Nai.',
      en: 'Golden Bee focuses on employment placement services, connecting factory, technical, office, and management talent with enterprises across industrial zones in Ho Chi Minh City, Binh Duong, and Dong Nai.',
      zh: '金蜂维纳专注职业介绍服务，为胡志明市、平阳省及同奈省工业区企业与求职者对接生产、技术、办公及管理类人才。',
    },
  },
  {
    id: 'location',
    question: {
      vi: 'Trụ sở chính của công ty đặt ở đâu?',
      en: 'Where is the headquarters located?',
      zh: '公司总部位于哪里？',
    },
    answer: {
      vi: 'Thửa đất LK6-01, Tái Định Cư Long Đức, Xã Bình An, TP Đồng Nai, Việt Nam.',
      en: 'Plot LK6-01, Long Duc Resettlement Area, Binh An Commune, Dong Nai, Vietnam.',
      zh: '越南同奈省平安社隆德安置区 LK6-01 地块。',
    },
  },
  {
    id: 'multilingual-fdi',
    question: {
      vi: 'Công ty có hỗ trợ đối tác sử dụng tiếng Việt, tiếng Anh và tiếng Trung không?',
      en: 'Do you support Vietnamese, English, and Chinese-speaking companies?',
      zh: '是否支持越南语、英语及中文企业沟通对接？',
    },
    answer: {
      vi: 'Có. Kênh thông tin và trao đổi của Golden Bee hỗ trợ cả 3 ngôn ngữ Việt, Anh và Trung cho doanh nghiệp nội địa lẫn nhà máy FDI tại Hồ Chí Minh, Bình Dương, Đồng Nai.',
      en: 'Yes. Golden Bee supports Vietnamese, English, and Simplified Chinese to serve both local businesses and FDI plants across Ho Chi Minh City, Binh Duong, and Dong Nai.',
      zh: '支持。金蜂维纳提供越南语、英语及简体中文服务，方便胡志明市、平阳省及同奈省的本地与外资工厂顺畅沟通。',
    },
  },
  {
    id: 'how-to-contact',
    question: {
      vi: 'Làm thế nào để liên hệ tuyển dụng hoặc tìm việc?',
      en: 'How can employers or job seekers get in touch?',
      zh: '用工企业或求职者如何直接联系？',
    },
    answer: {
      vi: 'Liên hệ trực tiếp qua hotline 0858 456 868, email ceoongvangvina@gmail.com hoặc ghé văn phòng tại Khu Tái Định Cư Long Đức, Bình An, Đồng Nai.',
      en: 'Call 0858 456 868 (+84 858 456 868), email ceoongvangvina@gmail.com, or visit our office in Long Duc Resettlement Area, Binh An, Dong Nai.',
      zh: '请直接致电 0858 456 868、发送邮件至 ceoongvangvina@gmail.com，或前往隆德安置区总部咨询。',
    },
  },
];
