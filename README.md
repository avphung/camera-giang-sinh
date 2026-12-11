# Camera Giáng Sinh

Ứng dụng web riêng (không liên quan photobooth): camera trực tiếp với sao lấp lánh, thiên thần bay lượn và hang đá Bêlem có các nhân vật thờ lạy Chúa Hài Đồng. Chụp xong ảnh tự lưu lên Google Drive, có mã QR riêng để người chụp quét lấy ảnh và chia sẻ.

- `index.html` – trang camera
- `admin.html` – quản trị: tạo đơn vị, cấp mật khẩu, khoá / kết thúc chương trình
- `v/index.html` – trang xem 1 ảnh theo mã QR
- `config.js` – **URL Apps Script** (`CGS.EXEC`) và địa chỉ trang (`CGS.APP`)
- `tools/apps-script.gs` – mã Google Apps Script riêng (thư mục Drive "Anh Camera Giang Sinh")

## Cài đặt 1 lần
1. Làm theo hướng dẫn ở đầu `tools/apps-script.gs` (tạo dự án Apps Script mới, chạy `setup`, triển khai Web app "Bất kỳ ai").
2. Dán URL `/exec` vào `config.js` → `EXEC`.
3. Đưa repo lên GitHub, bật GitHub Pages (nhánh `main`, thư mục gốc).
4. Mở `admin.html`, đăng nhập bằng khoá in trong nhật ký `setup`, tạo đơn vị → gửi link riêng (`…/#ma=<mật khẩu>`).

Cài đặt trên máy người dùng lưu ở `localStorage` khoá `cgs.settings` / `cgs.adminKey` (không đụng tới photobooth dù cùng tên miền avphung.github.io).
