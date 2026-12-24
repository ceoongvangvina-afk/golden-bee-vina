# GOLDEN BEE — 3D Interactive Corporate Landing Page

Trang giới thiệu doanh nghiệp 3D tập trung vào tương tác, thị giác, SEO và AI SEO (GEO/AEO) cho **CÔNG TY TNHH GIẢI PHÁP DOANH NGHIỆP ONG VÀNG VINA (`GOLDEN BEE VINA BUSINESS SOLUTIONS COMPANY LIMITED`)** — hoạt động trong lĩnh vực **Trung tâm giới thiệu việc làm (`VSIC 7810`)** tại Đồng Nai.

## Tech Stack
- **Framework**: Next.js 16 (App Router, `output: 'export'` thuần Frontend — không yêu cầu backend)
- **3D Engine**: Three.js (`SVGLoader` + `ExtrudeGeometry`, `InstancedMesh`, `RoomEnvironment` IBL, `UnrealBloomPass` thích ứng)
- **Ngôn ngữ & Styling**: TypeScript (`strict: true`), Vanilla CSS & CSS Modules + CSS Custom Properties (`tokens.css`)
- **Đa ngôn ngữ tĩnh**: Tiếng Việt (`/`, mặc định), Tiếng Anh (`/en/`), Tiếng Trung Giản Thể (`/zh/`)
- **SEO & AI SEO**: Pre-rendered HTML, `hreflang`, Schema.org JSON-LD `@graph` (`EmploymentAgency`, `Service`, `FAQPage`, `WebSite`), `sitemap.xml`, `robots.txt`, `llms.txt`, `llms-full.txt`

## Setup & Usage

```bash
# Cài đặt thư viện
npm install

# Chạy môi trường phát triển (lắng nghe trên 127.0.0.1:3010)
npm run dev

# Kiểm tra kiểu TypeScript
npm run typecheck

# Xuất bản build tĩnh (tạo thư mục out/ sẵn sàng deploy lên Cloudflare Pages, Vercel, Netlify, Nginx)
npm run build
```

## Production Domain Configuration
Tạo file `.env.local` (xem mẫu `.env.example`) trước khi build production để đồng bộ tên miền chính thức vào `canonical`, `hreflang`, `sitemap.xml`, `robots.txt` và JSON-LD:

```bash
NEXT_PUBLIC_SITE_URL=https://ten-mien-chinh-thuc.vn
```

## Extending Future Business Lines (OCP)
Hiện tại hệ thống kích hoạt duy nhất ngành nghề chính `VSIC 7810`. Khi công ty chính thức triển khai thêm ngành nghề mới, chỉ cần bổ sung bản ghi vào `businessLines` trong `src/domain/data/company.data.ts` mà không cần chỉnh sửa cấu trúc Three.js hay UI.
