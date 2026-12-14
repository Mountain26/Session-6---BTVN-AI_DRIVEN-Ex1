# Quy ước ứng dụng đặt phòng

Áp dụng cho hai màn mới và các luồng liên quan. Đối chiếu bố cục với `docs/design/rooms.png` và `docs/design/my-bookings.png`; dữ liệu lấy từ API, không sao chép dữ liệu minh họa trong ảnh.

1. Nút chính và mục điều hướng đang chọn dùng màu đỏ `#b3121b`.
2. Ngày hiển thị dạng `dd/mm/yyyy`; giá trị gửi API và lưu trong cơ sở dữ liệu giữ `yyyy-mm-dd`. Với bộ chọn ngày native, hiển thị thêm ngày đã chọn theo dạng `dd/mm/yyyy` bên cạnh.
3. Danh sách phòng và lịch dùng thẻ, không dùng bảng; ở chiều rộng 375px không có cuộn ngang và mọi nút vẫn bấm được.
4. Hủy lịch chỉ đổi trạng thái sang `cancelled`, giữ nguyên bản ghi; sau tải lại, thẻ vẫn hiện nhãn “Đã hủy” và không còn nút hủy.
5. Trước khi hủy phải hỏi xác nhận; chọn quay lại không thay đổi dữ liệu.
6. Thông báo thành công, lỗi, trạng thái tải và danh sách rỗng đều bằng tiếng Việt; lỗi mạng phải có cách thử lại.
7. Chỉ xem và đặt phòng; không có nút hoặc API thêm, sửa, xóa phòng.
8. Người dùng hiện tại là Nam, không thêm đăng nhập hoặc bộ chọn người dùng; “Lịch của tôi” chỉ hiển thị lịch của Nam từ API.
9. Màn “Phòng họp” hiển thị tên, sức chứa và các giờ đã đặt trong ngày được chọn; không tính lịch đã hủy vào giờ bận.
10. Mỗi nút “Đặt phòng này” mở form sẵn có với đúng phòng và ngày đang chọn; ba mục “Đặt phòng”, “Phòng họp”, “Lịch của tôi” đều điều hướng được.
11. Khi hủy xong, đặt lại cùng phòng/ngày/khung giờ phải thành công; các lịch đang còn hiệu lực vẫn chặn đặt trùng.
12. Luồng đặt phòng sẵn có tiếp tục tạo lịch qua API và báo lỗi dữ liệu thiếu, giờ kết thúc không sau giờ bắt đầu, hoặc lịch trùng; dữ liệu mới và trạng thái hủy vẫn tồn tại sau tải lại trang và khởi động lại server. Các trường hiển thị có tên truy cập đúng nhãn nhìn thấy, không gộp các lựa chọn hoặc ngày phụ vào tên trường.
