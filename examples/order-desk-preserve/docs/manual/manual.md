# Order Desk - Hướng dẫn sử dụng

> Generated from an accepted run. Version 0.4.0 - tree `ca6a1884037698a6` - gates PASS (LOCAL, 2026-12-07T12:05:12.330Z).

Order Desk là sổ đơn hàng cho cửa hàng nhỏ: tạo đơn, xác nhận, huỷ và xem doanh thu theo ngày.

## Nhân viên tạo và xác nhận đơn

*Role: Nhân viên - verified by AT-01, AT-03*

1. Mở Order Desk và nhập tên đăng nhập, mật khẩu.

   ![Màn hình đăng nhập](img/tao-don-dang-nhap.png)
   *Màn hình đăng nhập*

2. Bấm **Vào sổ**.
3. Ở khung **Tạo đơn mới**, chọn khách hàng.
4. Nhập số lượng cho từng mặt hàng. Ô **Tạm tính** cập nhật ngay.
5. Nhập giảm giá nếu có. Giảm trên 10% cần quản lý tạo đơn.

   ![Đơn mới: 2 bánh kem + 3 bánh mì, giảm 10%, tạm tính 697.500 đ](img/tao-don-tao-don.png)
   *Đơn mới: 2 bánh kem + 3 bánh mì, giảm 10%, tạm tính 697.500 đ*

6. Bấm **Lưu đơn nháp**. Đơn xuất hiện đầu danh sách với trạng thái *Nháp*.
7. Bấm **Xác nhận** trên dòng đơn. Đơn đã xác nhận được tính vào doanh thu.

   ![Đơn DH-0005 đã xác nhận](img/tao-don-da-xac-nhan.png)
   *Đơn DH-0005 đã xác nhận*


## Quản lý huỷ đơn đã xác nhận

*Role: Quản lý - verified by AT-07*

1. Đăng nhập bằng tài khoản quản lý.

   ![Chỉ quản lý thấy nút Huỷ đơn trên đơn đã xác nhận; máy chủ cũng từ chối yêu cầu huỷ của nhân viên](img/huy-don-nut-huy.png)
   *Chỉ quản lý thấy nút Huỷ đơn trên đơn đã xác nhận; máy chủ cũng từ chối yêu cầu huỷ của nhân viên*

2. Bấm **Huỷ đơn** trên đơn cần huỷ. Đơn chuyển sang *Đã huỷ* và không còn tính vào doanh thu.

   ![Doanh thu ngày 2026-11-01 sau khi huỷ DH-0001](img/huy-don-da-huy.png)
   *Doanh thu ngày 2026-11-01 sau khi huỷ DH-0001*


## Known limits

- Một cửa hàng, một sổ: chưa có nhiều chi nhánh.
- Chưa có hoá đơn, thanh toán, tồn kho hay hạch toán kế toán.
- Phiên đăng nhập giữ trong bộ nhớ: khởi động lại máy chủ thì phải đăng nhập lại.

---
Screenshots were taken from the running application with synthetic data. Requests to other origins were blocked during the run (0 blocked).
