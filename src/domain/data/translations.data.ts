import type { LocaleCode, TranslationDictionary } from '../types/i18n.types';

export const TRANSLATIONS: Readonly<Record<LocaleCode, TranslationDictionary>> = {
  vi: {
    seo: {
      title: 'Golden Bee Vina | Giới thiệu việc làm tại TP.HCM, Bình Dương và Đồng Nai',
      description:
        'Golden Bee Vina kết nối doanh nghiệp với người lao động tại các khu công nghiệp ở TP.HCM, Bình Dương và Đồng Nai. Hỗ trợ tuyển nhân sự sản xuất, kỹ thuật, văn phòng và quản lý. Liên hệ 0858 456 868.',
      keywords: [
        'Golden Bee Vina',
        'Công ty TNHH Giải Pháp Doanh Nghiệp Ong Vàng Vina',
        'giới thiệu việc làm khu công nghiệp',
        'giới thiệu việc làm Hồ Chí Minh Bình Dương Đồng Nai',
        'tuyển dụng lao động KCN Bình Dương Đồng Nai TP.HCM',
        'VSIC 7810',
      ],
      ogTitle: 'Golden Bee Vina | Giới thiệu việc làm tại khu công nghiệp',
      ogDescription:
        'Golden Bee Vina kết nối doanh nghiệp và người lao động tại các khu công nghiệp ở TP.HCM, Bình Dương và Đồng Nai.',
      ogImageAlt: 'Golden Bee Vina, dịch vụ giới thiệu việc làm tại khu công nghiệp',
    },
    nav: {
      about: 'Giới thiệu',
      services: 'Dịch vụ',
      process: 'Quy trình',
      contact: 'Liên hệ',
      callNow: '0858 456 868',
      skipToContent: 'Chuyển tới nội dung chính',
      languageLabel: 'Chọn ngôn ngữ',
      primaryNavigation: 'Điều hướng chính',
      mobileNavigation: 'Điều hướng trên điện thoại',
      sectionProgress: 'Các phần trên trang',
    },
    chapters: {
      hero: 'Tổng quan',
      about: 'Giới thiệu',
      services: 'Dịch vụ',
      process: 'Quy trình',
      contact: 'Liên hệ',
    },
    hero: {
      brandTag: 'Ong Vàng Vina · HCM · Bình Dương · Đồng Nai',
      headlineLine1: 'Kết nối doanh nghiệp',
      headlineLine2: 'với người lao động.',
      subheadline:
        'Golden Bee Vina hỗ trợ doanh nghiệp tuyển dụng và người lao động tìm việc tại các khu công nghiệp ở TP.HCM, Bình Dương và Đồng Nai.',
      primaryCta: 'Xem dịch vụ',
      secondaryCta: 'Liên hệ ngay',
      scrollPrompt: 'Về Golden Bee',
    },
    about: {
      eyebrow: 'Giới thiệu',
      title: 'Giới thiệu Golden Bee Vina',
      lead: 'Đặt trụ sở tại Đồng Nai, Golden Bee Vina cung cấp dịch vụ giới thiệu việc làm cho doanh nghiệp và người lao động tại các khu công nghiệp ở TP.HCM, Bình Dương và Đồng Nai. Chúng tôi chú trọng trao đổi rõ yêu cầu tuyển dụng và giới thiệu công việc phù hợp với từng ứng viên.',
      labelLegalName: 'Tên doanh nghiệp',
      labelCharterCapital: 'Vốn điều lệ',
      labelRepresentative: 'Người đại diện pháp luật',
      labelHeadquarters: 'Trụ sở chính',
    },
    services: {
      eyebrow: 'Dịch vụ',
      title: 'Giới thiệu việc làm',
      lead: 'Chúng tôi hỗ trợ doanh nghiệp tìm nhân sự và giúp người lao động lựa chọn công việc phù hợp với kỹ năng, kinh nghiệm và địa điểm mong muốn.',
      targetAudienceLabel: 'Đối tượng phù hợp',
      deliverablesLabel: 'Chúng tôi hỗ trợ',
      contactCta: 'Gọi tư vấn',
    },
    process: {
      eyebrow: 'Quy trình',
      title: 'Từ trao đổi đến nhận việc',
      lead: 'Golden Bee Vina hỗ trợ doanh nghiệp và ứng viên qua ba bước, từ xác định nhu cầu đến phỏng vấn và nhận việc.',
      stepLabel: 'Bước',
    },
    contact: {
      eyebrow: 'Liên hệ',
      title: 'Liên hệ Golden Bee',
      lead: 'Doanh nghiệp cần tuyển người hoặc người lao động muốn tìm việc có thể gọi điện hoặc gửi email cho chúng tôi.',
      hotlineLabel: 'Hotline',
      emailLabel: 'Email',
      officeLabel: 'Trụ sở',
      regionGroupLabel: 'Khu vực phục vụ',
      regions: {
        hcm: 'TP.HCM',
        binhDuong: 'Bình Dương',
        dongNai: 'Đồng Nai',
      },
    },
    footer: {
      legalLine: 'CÔNG TY TNHH GIẢI PHÁP DOANH NGHIỆP ONG VÀNG VINA',
    },
    fallback: {
      webglNotice: 'Trang đang hiển thị ở chế độ tiêu chuẩn.',
    },
  },

  en: {
    seo: {
      title: 'Golden Bee Vina | Employment Placement in Ho Chi Minh City, Binh Duong and Dong Nai',
      description:
        'Golden Bee Vina connects employers and job seekers in industrial zones across Ho Chi Minh City, Binh Duong and Dong Nai. We support hiring for production, technical, office and management roles. Call +84 858 456 868.',
      keywords: [
        'Golden Bee Vina Business Solutions',
        'employment agency Ho Chi Minh City Binh Duong Dong Nai',
        'Vietnam industrial zone recruitment center',
        'factory workforce placement Southern Vietnam',
        'VSIC 7810',
      ],
      ogTitle: 'Golden Bee Vina | Employment Placement for Industrial Zones',
      ogDescription:
        'Golden Bee Vina connects employers and job seekers in industrial zones across Ho Chi Minh City, Binh Duong and Dong Nai.',
      ogImageAlt: 'Golden Bee Vina employment placement services',
    },
    nav: {
      about: 'About',
      services: 'Services',
      process: 'Process',
      contact: 'Contact',
      callNow: '0858 456 868',
      skipToContent: 'Skip to main content',
      languageLabel: 'Select language',
      primaryNavigation: 'Main navigation',
      mobileNavigation: 'Mobile navigation',
      sectionProgress: 'Page sections',
    },
    chapters: {
      hero: 'Overview',
      about: 'About',
      services: 'Services',
      process: 'Process',
      contact: 'Contact',
    },
    hero: {
      brandTag: 'Golden Bee Vina · HCMC · Binh Duong · Dong Nai',
      headlineLine1: 'Connecting employers',
      headlineLine2: 'and job seekers.',
      subheadline:
        'Golden Bee Vina helps employers hire and job seekers find work in industrial zones across Ho Chi Minh City, Binh Duong and Dong Nai.',
      primaryCta: 'View services',
      secondaryCta: 'Contact us',
      scrollPrompt: 'About Golden Bee',
    },
    about: {
      eyebrow: 'About us',
      title: 'About Golden Bee Vina',
      lead: 'Based in Dong Nai, Golden Bee Vina provides employment placement services to businesses and job seekers in industrial zones across Ho Chi Minh City, Binh Duong and Dong Nai. We clarify hiring requirements and introduce candidates to suitable roles.',
      labelLegalName: 'Registered name',
      labelCharterCapital: 'Charter capital',
      labelRepresentative: 'Legal representative',
      labelHeadquarters: 'Headquarters',
    },
    services: {
      eyebrow: 'Services',
      title: 'Employment placement',
      lead: 'We help employers find candidates and job seekers find roles that match their skills, experience and preferred location.',
      targetAudienceLabel: 'Who it is for',
      deliverablesLabel: 'How we help',
      contactCta: 'Call for advice',
    },
    process: {
      eyebrow: 'Our process',
      title: 'From first conversation to starting work',
      lead: 'Golden Bee Vina supports employers and candidates in three steps, from discussing their needs to interviewing and starting work.',
      stepLabel: 'Step',
    },
    contact: {
      eyebrow: 'Contact',
      title: 'Contact Golden Bee',
      lead: 'Employers looking to hire and job seekers looking for work can call or email us.',
      hotlineLabel: 'Hotline',
      emailLabel: 'Email',
      officeLabel: 'Headquarters',
      regionGroupLabel: 'Service regions',
      regions: {
        hcm: 'HCMC',
        binhDuong: 'Binh Duong',
        dongNai: 'Dong Nai',
      },
    },
    footer: {
      legalLine: 'GOLDEN BEE VINA BUSINESS SOLUTIONS COMPANY LIMITED',
    },
    fallback: {
      webglNotice: 'The page is displayed in standard mode.',
    },
  },

  zh: {
    seo: {
      title: '金蜂维纳 Golden Bee Vina | 工业区职业介绍服务',
      description:
        '金蜂维纳为越南胡志明市、平阳省和同奈省工业区的企业与求职者提供职业介绍服务，协助招聘生产、技术、办公及管理人员。联系电话：+84 858 456 868。',
      keywords: [
        '金蜂维纳企业解决方案有限公司',
        'Golden Bee Vina',
        '越南胡志明市平阳省同奈省工业区招聘',
        '越南南部工业区职业介绍中心',
        'VSIC 7810',
      ],
      ogTitle: '金蜂维纳 | 工业区职业介绍服务',
      ogDescription:
        '金蜂维纳为胡志明市、平阳省和同奈省工业区的企业与求职者提供就业对接服务。',
      ogImageAlt: '金蜂维纳 Golden Bee Vina 职业介绍服务',
    },
    nav: {
      about: '关于我们',
      services: '核心服务',
      process: '合作流程',
      contact: '联系我们',
      callNow: '0858 456 868',
      skipToContent: '跳至正文',
      languageLabel: '切换语言',
      primaryNavigation: '主导航',
      mobileNavigation: '移动端导航',
      sectionProgress: '页面章节',
    },
    chapters: {
      hero: '总览',
      about: '关于',
      services: '服务',
      process: '流程',
      contact: '联系',
    },
    hero: {
      brandTag: '金蜂维纳 · 胡志明 · 平阳 · 同奈',
      headlineLine1: '为企业寻找合适人才，',
      headlineLine2: '为求职者介绍合适工作。',
      subheadline:
        '金蜂维纳为胡志明市、平阳省和同奈省工业区的企业与求职者提供招聘和就业对接服务。',
      primaryCta: '查看服务',
      secondaryCta: '联系我们',
      scrollPrompt: '了解金蜂维纳',
    },
    about: {
      eyebrow: '关于金蜂维纳',
      title: '关于金蜂维纳',
      lead: '金蜂维纳总部位于越南同奈省，为胡志明市、平阳省和同奈省工业区的企业与求职者提供职业介绍服务。我们会先了解招聘需求，再向求职者介绍合适的岗位。',
      labelLegalName: '注册名称',
      labelCharterCapital: '注册资本',
      labelRepresentative: '总经理',
      labelHeadquarters: '公司总部',
    },
    services: {
      eyebrow: '服务项目',
      title: '职业介绍与招聘服务',
      lead: '我们协助企业寻找合适的人选，也帮助求职者根据技能、经验和期望的工作地点选择岗位。',
      targetAudienceLabel: '适用对象',
      deliverablesLabel: '服务内容',
      contactCta: '电话咨询',
    },
    process: {
      eyebrow: '合作流程',
      title: '从沟通需求到入职',
      lead: '金蜂维纳通过三个步骤协助企业与求职者沟通需求、筛选简历并安排面试和入职。',
      stepLabel: '步骤',
    },
    contact: {
      eyebrow: '联系我们',
      title: '联系金蜂维纳',
      lead: '企业招聘或个人求职，都可以通过电话或邮件联系我们。',
      hotlineLabel: '联系电话',
      emailLabel: '企业邮箱',
      officeLabel: '公司地址',
      regionGroupLabel: '服务区域',
      regions: {
        hcm: '胡志明市',
        binhDuong: '平阳省',
        dongNai: '同奈省',
      },
    },
    footer: {
      legalLine: '金蜂维纳企业解决方案有限公司 · GOLDEN BEE',
    },
    fallback: {
      webglNotice: '页面正在以标准模式显示。',
    },
  },
};

export function getTranslation(locale: LocaleCode): TranslationDictionary {
  return TRANSLATIONS[locale];
}
