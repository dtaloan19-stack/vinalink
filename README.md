# Vinalink Wellness Hub — Web App Dự Án “Liên Kết Nhiệm Màu”

Web App Landing Page & Công cụ mô phỏng hoa hồng tương tác cho dự án **Vinalink** (Chăm sóc sức khỏe chủ động từ thảo dược Việt kết hợp Y học hiện đại & Cơ chế Gói Vàng 10.000 CV chuẩn `KHTT 12.6.2026`).

## Điểm nổi bật của Web App
- **Chuẩn kiến thức 100% từ tài liệu nguồn** (`D:\AntiGravity\Source\vinalink`):
  - Hệ sinh thái Vinalink Group từ 2006 (Trụ sở Cầu Giấy, Viện Thực Phẩm Chức Năng, Nhà máy IMC chuẩn GMP–CGMP–ISO, Vùng nguyên liệu sạch, IMC Deltamune, Bio Quantum, Enzyme).
  - Nguyên lý 4 bước tương tác: **THANH – ĐIỀU – BỔ – PHÒNG**.
  - **04 Nhóm sản phẩm thiết yếu** (Tab tương tác kèm ảnh chính hãng & review công tâm 80/20).
  - Quy trình vận hành tinh gọn qua **`vnl.com.vn`** (mua thẳng kho hãng, không ôm kho).
  - **04 Cấp độ tham gia** (KHTT miễn phí, NPP Đồng 2k CV, Bạc 4k CV, **Gói Vàng 10k CV**) và **07 khoản hoa hồng** theo `KHTT 12.6.2026`.
  - **Công cụ Mô phỏng Thu nhập & Danh hiệu thời gian thực** (khớp chính xác Manager 21,8 triệu • Senior Manager 60 triệu • Director 128,9 triệu).
  - Bảng đầy đủ **10 Danh hiệu** (Manager → Ambassador), lộ trình 6 tháng **Nhóm Ưu Tú**, câu chuyện trải nghiệm 38 sản phẩm & FAQ pháp lý rõ ràng.
- **Responsive toàn diện (`360px` → `1440px+`)**, tối ưu chuyển đổi di động với thanh dính đáy (`Gọi tư vấn | Nhắn Zalo | Mở mã KHTT`).

## Cấu trúc dự án
- `public/index.html`, `public/styles.css`, `public/script.js`: Giao diện & logic tính hoa hồng KHTT.
- `public/assets/`: 10 hình ảnh tối ưu hóa (<800 KB tổng dung lượng) từ bộ tài liệu Vinalink.
- `VINALINK_KNOWLEDGE.md`: Bản tổng hợp kiến thức đã học từ `D:\AntiGravity\Source\vinalink`.
- `vercel.json`: Cấu hình triển khai tĩnh trên Vercel (`outputDirectory: "public"`).
- `server.py` & `start.bat`: Chạy xem thử cục bộ không cần cài thư viện.
- `.github/workflows/deploy-pages.yml`: Workflow triển khai GitHub Pages tự động.

## Chạy cục bộ ngay
```powershell
python server.py
```
Mở trình duyệt tại: `http://127.0.0.1:8792`

## Tùy chỉnh nhanh Hotline / Zalo / Google Sheets
Mở `public/script.js` và điền `SITE_CONFIG`:
- `hotlineDisplay` & `hotlineRaw`
- `zaloPhone`
- `googleSheetWebhookUrl`
