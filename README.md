# Photo Sharing — Lab 2

1. Dùng Node.js 22.12+ (hoặc 20.19+ trong dòng 20).
2. Trên [MongoDB Atlas](https://cloud.mongodb.com), tạo database user có quyền đọc/ghi, thêm IP hiện tại vào Network Access rồi lấy URI **Connect → Drivers**. Tạo `.env` từ `.env.example` và điền `DB_URL`, có tên database riêng `photo_sharing_lab2` sau hostname. Không chia sẻ file `.env`.
3. Từ thư mục dự án, chạy:

   ```sh
   npm install
   node ./db/dbLoad.js
   npm run build
   npm start
   ```

   **Lưu ý:** `dbLoad.js` xóa dữ liệu trong các collection người dùng, ảnh và schema info của database được chỉ định trước khi nạp dữ liệu mẫu. Chỉ chạy trên database riêng dành cho lab. Không cần chạy lại mỗi lần mở app.

4. Mở <http://localhost:8081>. Bấm tên để xem hồ sơ, nhãn xanh để xem ảnh, nhãn đỏ để xem bình luận. Bấm vào ảnh thu nhỏ hoặc nội dung bình luận để mở ảnh gốc cùng tất cả bình luận.

`npm test` kiểm tra các API HTTP với truy vấn MongoDB giả lập, không cần Atlas.

