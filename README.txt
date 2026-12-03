PRIVACY-FIRST AI — HƯỚNG DẪN HIỆN TẠI

Hướng dẫn chạy, cấu hình AI và mô tả giới hạn của phiên bản hiện tại nằm trong README.md.

Tóm tắt:
- Chạy backend và giao diện bằng ./start-sqlite.ps1, sau đó mở http://127.0.0.1:8765.
- Tài khoản, workspace và lịch sử quét được lưu trong SQLite cục bộ.
- Trợ lý dùng Groq khi GROQ_API_KEY được đặt trong môi trường backend. Không đặt khóa trong HTML hoặc JavaScript.
- Khi chưa cấu hình khóa, trợ lý dùng phản hồi dự phòng; quét link/tin nhắn luôn chạy bộ quy tắc trên máy chủ.
- Ảnh chụp hiện chỉ được xem trước trên thiết bị. Hãy trích xuất chữ bằng OCR, tự che thông tin cá nhân rồi dán vào màn hình quét.
- Shop, đơn hàng, tài chính và phân tích thị trường vẫn có dữ liệu minh họa; ứng dụng chưa được triển khai trực tuyến.
