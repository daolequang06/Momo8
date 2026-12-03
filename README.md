# Privacy-First AI

Ứng dụng web hỗ trợ mua sắm và bán hàng an toàn, gồm hai vai trò người mua và người bán. Luồng AI tập trung vào trợ lý mua sắm và sàng lọc link/tin nhắn đáng ngờ.

## Công nghệ

- Frontend: HTML, CSS và JavaScript thuần.
- Backend: ASP.NET Core Minimal API.
- Lưu trữ: SQLite.
- AI tùy chọn: Groq API, chỉ được gọi từ backend; không cần khóa để dùng chế độ dự phòng.

## Chạy trên máy cá nhân

1. Cài .NET SDK 10.
2. Mở terminal tại thư mục `Privacy-First-AI-App-UI`.
3. Chạy `./start-sqlite.ps1` trên Windows hoặc `./start-sqlite.sh` trên macOS/Linux.
4. Truy cập `http://127.0.0.1:8765/` và tạo tài khoản người mua hoặc người bán.

Không cần cấu hình khóa AI để thử ứng dụng. Khi chưa có `GROQ_API_KEY`, trợ lý dùng phản hồi dự phòng trên máy chủ; quét rủi ro luôn dùng bộ quy tắc cục bộ.

## Cấu hình AI và CORS

Sao chép `.env.example` làm danh sách biến môi trường tham khảo và đặt giá trị vào môi trường của tiến trình backend. PowerShell không tự nạp tệp `.env`.

- `GROQ_API_KEY`: khóa bí mật Groq. Không đặt khóa này trong HTML, JavaScript hoặc repo.
- `GROQ_MODEL`: model Groq, mặc định `openai/gpt-oss-20b`.
- `PRIVACY_FIRST_AI_ALLOWED_ORIGINS`: danh sách origin chính xác, phân cách bằng dấu phẩy. Khi triển khai, thay các origin local bằng origin HTTPS của frontend.
- `PRIVACY_FIRST_AI_DATA_DIR`: thư mục lưu `app.sqlite`.
- `PORT`: cổng backend; nền tảng hosting thường tự cung cấp biến này.

Nếu frontend và backend chạy trên hai máy chủ khác nhau, cập nhật `window.PRIVACY_FIRST_AI_API_BASE` trong `api-config.js` thành URL HTTPS của backend.

Ví dụ đặt biến trong PowerShell trước khi chạy server:

```powershell
$env:GROQ_API_KEY = "your-groq-secret-key"
$env:GROQ_MODEL = "openai/gpt-oss-20b"
$env:PRIVACY_FIRST_AI_ALLOWED_ORIGINS = "http://127.0.0.1:8765"
./start-sqlite.ps1
```

Trước khi gửi văn bản đến LLM, backend che số điện thoại, email và các dãy số dài. Kết quả quét được lưu theo tài khoản trong `scan_history`. Nội dung ảnh không được tải lên; hiện người dùng cần dùng OCR riêng, tự che thông tin cá nhân rồi dán phần chữ vào màn hình quét. Điểm rủi ro chỉ là sàng lọc, không xác nhận một website an toàn tuyệt đối.

## Dữ liệu demo và thanh toán

Người mua đã đăng nhập có thể xem sản phẩm còn hàng từ tài khoản người bán khác và đặt hàng mô phỏng. Mỗi đơn demo chỉ gồm sản phẩm của một cửa hàng. Checkout lưu đơn vào SQLite và cập nhật đồng thời workspace của người mua và người bán: tồn kho, số lượng đã bán, doanh thu/giá vốn, chi tiêu và lịch sử đơn. Người bán xác nhận đơn rồi bàn giao vận chuyển; người mua xác nhận đã nhận hàng. Với đơn hoàn tất, người mua có thể gửi yêu cầu hoàn tiền mô phỏng để người bán duyệt và có thể đánh giá 1–5 sao (được phép sửa đánh giá). Hủy và hoàn tiền cập nhật lại kho cùng các số liệu tài chính liên quan. Trạng thái, yêu cầu hoàn tiền và đánh giá được lưu cho cả tài khoản trong SQLite. Thử mua vượt tồn kho sẽ bị từ chối mà không thay đổi dữ liệu.

Người mua cũng có thể lưu voucher demo theo Shopee, Tiki, Lazada và TikTok Shop rồi áp dụng trong giỏ hàng cho sản phẩm của đúng sàn. Mức giảm được tính theo điều kiện đơn tối thiểu và mức trần của từng mã; mã đã dùng sẽ rời khỏi kho voucher. Voucher chỉ giảm giá cho đơn mô phỏng bên trong ứng dụng, không có giá trị trên các sàn.

Đây chỉ là luồng demo nội bộ: không thu tiền, không kết nối MoMo sandbox hay ngân hàng. Shop có thể hiển thị sản phẩm Tiki lấy trực tiếp khi nguồn cho phép và sản phẩm Lazada từ affiliate feed đã cấu hình; thanh toán trong ứng dụng vẫn là mô phỏng. Số liệu phân tích thị trường vẫn là dữ liệu mẫu.

## Tiện ích giao diện và giới hạn

- Trợ lý mua sắm, phân tích người bán và Mèo hỗ trợ dùng Groq khi máy chủ có `GROQ_API_KEY`; nếu chưa cấu hình hoặc API không phản hồi, ứng dụng tự dùng chế độ dự phòng.
- Nút con mắt trên thanh workspace ẩn/hiện số tiền ở các khu vực tài chính của người mua và người bán.
- Cài đặt có lối tắt hồ sơ cá nhân và liên kết ví/ngân hàng mô phỏng. Bản demo chỉ lưu nhà cung cấp, tên gợi nhớ và 4 số cuối; không kết nối giao dịch, không yêu cầu thông tin đăng nhập ngân hàng hoặc mã OTP.

## Triển khai

Backend hiện lắng nghe HTTP và phù hợp để chạy local hoặc sau reverse proxy. Khi triển khai công khai, cần cấu hình HTTPS tại hosting, đặt `GROQ_API_KEY` trong kho bí mật của nền tảng, đặt `PRIVACY_FIRST_AI_ALLOWED_ORIGINS` thành đúng origin HTTPS của frontend, và gắn lưu trữ bền vững cho thư mục SQLite. Tài liệu này chưa đại diện cho một bản đã triển khai trực tuyến.
