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
    vi: 'Công ty trách nhiệm hữu hạn một thành viên',
    en: 'One-Member Limited Liability Company',
    zh: '一人有限责任公司',
  },
  charterCapitalDisplay: {
    vi: '2.000.000.000 đồng',
    en: 'VND 2,000,000,000',
    zh: '2,000,000,000 越南盾',
  },
  charterCapitalNote: {
    vi: 'Hai tỷ đồng · 100% vốn tư nhân',
    en: 'Two billion VND · 100% private capital',
    zh: '二十亿越南盾 · 100% 民营资本',
  },
  legalRepresentativeName: 'Đinh Tiến Triều',
  legalRepresentativeRole: {
    vi: 'Giám đốc · Người đại diện theo pháp luật',
    en: 'Director · Legal Representative',
    zh: '总经理 · 法定代表人',
  },
  address: {
    vi: 'Thửa đất LK6-01, Khu tái định cư Long Đức, xã Bình An, TP Đồng Nai, Việt Nam',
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
        vi: 'Golden Bee Vina giới thiệu việc làm, kết nối doanh nghiệp tuyển dụng với người lao động phù hợp theo yêu cầu của từng vị trí tại các khu công nghiệp ở TP.HCM, Bình Dương và Đồng Nai.',
        en: 'Golden Bee Vina connects employers with candidates who meet the requirements of each role in industrial zones across Ho Chi Minh City, Binh Duong and Dong Nai.',
        zh: '金蜂维纳为胡志明市、平阳省和同奈省工业区提供职业介绍服务，根据岗位要求为企业推荐合适的求职者。',
      },
      modules: [
        {
          id: 'industrial-workforce',
          indexCode: '01',
          icon: 'factory',
          title: {
            vi: 'Giới thiệu lao động sản xuất và kỹ thuật',
            en: 'Production and Technical Recruitment',
            zh: '生产与技术岗位招聘',
          },
          shortTitle: {
            vi: 'Lao động nhà xưởng',
            en: 'Factory Workforce',
            zh: '工厂与技术人才',
          },
          summary: {
            vi: 'Giới thiệu lao động phổ thông, công nhân vận hành dây chuyền và kỹ thuật viên phù hợp với ca làm, tay nghề và yêu cầu an toàn của nhà máy.',
            en: 'We introduce general workers, production operators and technicians who match a factory’s shift schedules, skill needs and safety requirements.',
            zh: '根据工厂的班次、技能和安全要求，推荐普工、产线操作员和技术员。',
          },
          targetAudience: {
            vi: 'Nhà máy sản xuất, xưởng lắp ráp, đơn vị kho vận và doanh nghiệp có vốn đầu tư nước ngoài tại các khu công nghiệp ở TP.HCM, Bình Dương và Đồng Nai',
            en: 'Manufacturing plants, assembly workshops, warehouses, and FDI enterprises across industrial zones in Ho Chi Minh City, Binh Duong, and Dong Nai',
            zh: '位于胡志明市、平阳省及同奈省工业区的制造工厂、装配车间、仓储物流与外资（FDI）企业',
          },
          deliverables: {
            vi: [
              'Ghi nhận số lượng cần tuyển, ca làm và yêu cầu về sức khỏe, tay nghề của nhà máy',
              'Sàng lọc hồ sơ theo yêu cầu công việc và địa điểm làm việc',
              'Sắp xếp lịch phỏng vấn trực tiếp hoặc trực tuyến cho ứng viên',
            ],
            en: [
              'Confirm staffing numbers, shifts, and health and skill requirements',
              'Screen candidates for the role and work location',
              'Arrange on-site or online interviews',
            ],
            zh: [
              '确认工厂的招聘人数、班次及健康和技能要求',
              '根据岗位和工作地点筛选简历',
              '为候选人安排现场或线上面试',
            ],
          },
        },
        {
          id: 'corporate-management',
          indexCode: '02',
          icon: 'briefcase',
          title: {
            vi: 'Tuyển nhân sự văn phòng, chuyên viên và quản lý',
            en: 'Office, Specialist and Management Recruitment',
            zh: '办公、专业及管理岗位招聘',
          },
          shortTitle: {
            vi: 'Văn phòng và quản lý',
            en: 'Office & Management',
            zh: '办公与管理岗位',
          },
          summary: {
            vi: 'Tìm và giới thiệu ứng viên cho các vị trí hành chính, điều phối sản xuất, lập kế hoạch, thông dịch và giám sát, dựa trên yêu cầu và môi trường làm việc của doanh nghiệp.',
            en: 'We find candidates for administrative, production coordination, planning, interpreting and supervisory roles based on each company’s needs and working environment.',
            zh: '根据企业的岗位要求和工作环境，推荐行政、生产协调、计划、口译及基层主管等岗位的候选人。',
          },
          targetAudience: {
            vi: 'Doanh nghiệp trong nước và doanh nghiệp có vốn đầu tư nước ngoài cần nhân sự vận hành hoặc sử dụng ngoại ngữ',
            en: 'Domestic companies and FDI enterprises seeking operational staff and multilingual talent',
            zh: '需要运营专员及越/英/中多语种沟通人才的本地与外资企业',
          },
          deliverables: {
            vi: [
              'Trao đổi về mô tả công việc, yêu cầu ngoại ngữ và kinh nghiệm',
              'Đánh giá sơ bộ chuyên môn và định hướng công việc của ứng viên',
              'Gửi danh sách ứng viên phù hợp cho bộ phận nhân sự',
            ],
            en: [
              'Review job descriptions, language requirements and experience',
              'Assess candidates’ skills and career goals',
              'Share a shortlist of suitable candidates with the HR team',
            ],
            zh: [
              '了解岗位职责、语言要求和工作经验要求',
              '初步评估候选人的专业能力和职业意向',
              '向企业人力资源部门提供合适的候选人名单',
            ],
          },
        },
        {
          id: 'candidate-matching',
          indexCode: '03',
          icon: 'userCheck',
          title: {
            vi: 'Tư vấn hồ sơ và giới thiệu việc làm',
            en: 'Job Seeker Advice and Placement',
            zh: '求职咨询与职业介绍',
          },
          shortTitle: {
            vi: 'Tư vấn tìm việc',
            en: 'Job Seeker Support',
            zh: '求职咨询',
          },
          summary: {
            vi: 'Cung cấp thông tin về vị trí, địa điểm và môi trường làm việc để người tìm việc lựa chọn công việc phù hợp với năng lực và mong muốn.',
            en: 'We explain the role, location and working environment so job seekers can choose work that fits their skills and preferences.',
            zh: '向求职者介绍岗位职责、工作地点和工作环境，帮助他们选择符合自身能力和意愿的工作。',
          },
          targetAudience: {
            vi: 'Lao động phổ thông, kỹ thuật viên, sinh viên mới tốt nghiệp và người tìm việc tại các khu công nghiệp ở TP.HCM, Bình Dương và Đồng Nai',
            en: 'General workers, skilled technicians, recent graduates, and professionals seeking jobs across HCMC, Binh Duong, and Dong Nai industrial zones',
            zh: '在胡志明市、平阳省及同奈省工业区寻找稳定工作的普工、技术工人、应届毕业生及职场人士',
          },
          deliverables: {
            vi: [
              'Tiếp nhận hồ sơ, kinh nghiệm và mong muốn về địa điểm, thời gian làm việc',
              'Hỗ trợ chuẩn bị phỏng vấn và tư vấn vị trí phù hợp với tay nghề',
              'Giới thiệu ứng viên đến doanh nghiệp có vị trí phù hợp',
            ],
            en: [
              'Review work history, skills and preferred locations or shifts',
              'Help candidates prepare for interviews and explore suitable roles',
              'Introduce candidates to employers with matching openings',
            ],
            zh: [
              '了解求职者的工作经历、技能和期望的地点及班次',
              '协助准备面试，建议适合的岗位',
              '向有相应岗位需求的企业推荐候选人',
            ],
          },
        },
        {
          id: 'employer-coordination',
          indexCode: '04',
          icon: 'handshake',
          title: {
            vi: 'Phối hợp quy trình tuyển dụng',
            en: 'Hiring Coordination',
            zh: '招聘流程协调',
          },
          shortTitle: {
            vi: 'Điều phối tuyển dụng',
            en: 'Hiring Coordination',
            zh: '招聘协调',
          },
          summary: {
            vi: 'Phối hợp với bộ phận nhân sự để thống nhất tiêu chí tuyển dụng, sắp xếp phỏng vấn và theo dõi việc nhận việc của ứng viên.',
            en: 'We work with HR teams to agree on hiring criteria, schedule interviews and follow up as candidates start work.',
            zh: '与企业人力资源部门确认招聘标准、安排面试并跟进入职情况。',
          },
          targetAudience: {
            vi: 'Ban giám đốc, quản lý nhà xưởng và bộ phận nhân sự cần phối hợp tiếp nhận, phỏng vấn ứng viên',
            en: 'Directors, plant managers, and HR teams streamlining candidate intake and interviewing',
            zh: '希望提升候选人对接与面试效率的企业管理层、厂长及 HR 团队',
          },
          deliverables: {
            vi: [
              'Thống nhất tiêu chí sàng lọc hồ sơ với doanh nghiệp',
              'Sắp xếp lịch phỏng vấn và cập nhật tình trạng ứng viên',
              'Hỗ trợ trao đổi bằng tiếng Việt, tiếng Anh và tiếng Trung với đối tác',
            ],
            en: [
              'Agree on screening criteria with the employer',
              'Schedule interviews and share candidate updates',
              'Support communication in Vietnamese, English and Chinese',
            ],
            zh: [
              '与企业确认简历筛选标准',
              '安排面试并及时反馈候选人进展',
              '提供越南语、英语和中文沟通支持',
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
      vi: 'Thống nhất thông tin',
      en: 'Confirm the details',
      zh: '确认需求信息',
    },
    description: {
      vi: 'Doanh nghiệp chia sẻ vị trí cần tuyển, mức lương và ca làm. Người tìm việc cho biết kinh nghiệm và công việc mong muốn.',
      en: 'Employers share open roles, pay and shifts. Job seekers tell us about their experience and the work they want.',
      zh: '企业说明招聘岗位、薪资和班次。求职者介绍工作经验和意向岗位。',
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
      vi: 'Theo tay nghề và địa điểm',
      en: 'Skills and location',
      zh: '考虑技能与地点',
    },
    description: {
      vi: 'Golden Bee sàng lọc ứng viên theo yêu cầu công việc, tay nghề và khả năng đi lại đến nơi làm việc.',
      en: 'Golden Bee screens candidates for the skills required and the practicality of commuting to the workplace.',
      zh: '金蜂维纳根据岗位要求、技能和通勤情况筛选候选人。',
    },
  },
  {
    id: 'placement',
    stepNumber: '03',
    gearIndex: 2,
    title: {
      vi: 'Phỏng vấn và nhận việc',
      en: 'Interview and start work',
      zh: '面试与入职',
    },
    subtitle: {
      vi: 'Theo dõi đến khi nhận việc',
      en: 'Follow up through day one',
      zh: '跟进入职情况',
    },
    description: {
      vi: 'Chúng tôi sắp xếp phỏng vấn, trao đổi rõ điều kiện làm việc và theo dõi quá trình nhận việc của ứng viên.',
      en: 'We arrange interviews, clarify employment terms and stay in touch with candidates through their first day.',
      zh: '我们安排面试，说明工作条件，并跟进候选人的入职情况。',
    },
  },
];

export const FAQ_ITEMS: readonly FaqItem[] = [
  {
    id: 'core-service',
    question: {
      vi: 'Golden Bee Vina hiện cung cấp dịch vụ gì?',
      en: 'What services does Golden Bee Vina provide?',
      zh: '金蜂维纳提供哪些服务？',
    },
    answer: {
      vi: 'Golden Bee giới thiệu việc làm cho các vị trí sản xuất, kỹ thuật, văn phòng và quản lý tại các khu công nghiệp ở TP.HCM, Bình Dương và Đồng Nai.',
      en: 'We provide employment placement for production, technical, office and management roles in industrial zones across Ho Chi Minh City, Binh Duong and Dong Nai.',
      zh: '我们为胡志明市、平阳省和同奈省工业区的企业推荐生产、技术、办公及管理岗位的候选人。',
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
      vi: 'Thửa đất LK6-01, Khu tái định cư Long Đức, xã Bình An, TP Đồng Nai, Việt Nam.',
      en: 'Plot LK6-01, Long Duc Resettlement Area, Binh An Commune, Dong Nai, Vietnam.',
      zh: '越南同奈省平安社隆德安置区 LK6-01 地块。',
    },
  },
  {
    id: 'multilingual-fdi',
    question: {
      vi: 'Công ty có hỗ trợ đối tác sử dụng tiếng Việt, tiếng Anh và tiếng Trung không?',
      en: 'Can we communicate in Vietnamese, English or Chinese?',
      zh: '可以用越南语、英语或中文沟通吗？',
    },
    answer: {
      vi: 'Có. Golden Bee hỗ trợ trao đổi bằng tiếng Việt, tiếng Anh và tiếng Trung với doanh nghiệp trong nước và doanh nghiệp có vốn đầu tư nước ngoài.',
      en: 'Yes. We communicate with local and foreign-invested businesses in Vietnamese, English and Chinese.',
      zh: '可以。我们为本地和外资企业提供越南语、英语和中文沟通支持。',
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
      vi: 'Bạn có thể gọi 0858 456 868, gửi email đến ceoongvangvina@gmail.com hoặc đến văn phòng tại Khu tái định cư Long Đức, xã Bình An, Đồng Nai.',
      en: 'Call 0858 456 868 (+84 858 456 868), email ceoongvangvina@gmail.com, or visit our office in Long Duc Resettlement Area, Binh An, Dong Nai.',
      zh: '请直接致电 0858 456 868、发送邮件至 ceoongvangvina@gmail.com，或前往隆德安置区总部咨询。',
    },
  },
];
