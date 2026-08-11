# TodoX

Ứng dụng web quản lý công việc cá nhân (To-do List) nhiều người dùng, xây dựng theo mô hình
full-stack — từ thiết kế cơ sở dữ liệu, xây dựng API, phát triển giao diện, đến triển khai
sản phẩm thực tế.

🔗 **Bản deploy thực tế:** https://todo-app-o8mp.onrender.com/

## Tính năng

- **Xác thực người dùng**: đăng ký/đăng nhập bằng email — mật khẩu (bcrypt), JWT access
  token + refresh token, mỗi người dùng chỉ thấy đúng dữ liệu của mình.
- **Quản lý task**: thêm/sửa/xóa/đánh dấu hoàn thành, task con (subtask) kèm % tiến độ.
- **Danh sách (List)**: tạo nhiều danh sách riêng để phân loại công việc.
- **Nhãn (Tag)**: gắn nhiều nhãn có màu cho 1 task, lọc theo nhãn.
- **Bộ lọc & tìm kiếm**: theo trạng thái, thời gian, dấu sao, danh sách, nhãn; tìm theo tên
  có debounce.
- **Mức độ ưu tiên & hạn chót**: gán priority, dueDate; sắp xếp thông minh nhiều tầng xử lý
  ngay tại tầng database (MongoDB Aggregation `$facet`/`$lookup`).
- **Thông báo được lưu trữ**: task sắp đến hạn/quá hạn được ghi thành thông báo, có trạng
  thái đã đọc/chưa đọc.
- **Giao diện sáng/tối** (theming).

## Cấu trúc dự án

```
TodoApp/
├── backend/          # Node.js + Express + MongoDB (Mongoose), ESM
│   └── src/
│       ├── config/       # kết nối MongoDB (db.js)
│       ├── model/        # User, Task, List, Subtask, Tag, TaskTag, Notification, RefreshToken
│       ├── controller/    # logic nghiệp vụ cho từng resource
│       ├── routes/       # định tuyến REST API theo tài nguyên
│       ├── middleware/    # authMiddleware.js (verifyToken - xác thực JWT)
│       ├── utils/        # generateTokens.js
│       └── server.js     # điểm khởi chạy Express app
├── frontend/         # React (Vite) + TailwindCSS
│   └── src/
│       ├── pages/         # HomePage, LoginPage, RegisterPage, NotFound
│       ├── components/    # TaskCard, AddTask, Sidebar, Header, NotificationBell...
│       ├── context/       # ThemeContext, AuthContext
│       └── lib/           # axios.js (gọi API), utils.js, data.js
├── shared/           # constants.js — hằng số dùng chung Frontend & Backend (DRY)
└── package.json      # script gốc, chạy đồng thời backend + frontend khi dev
```

## Yêu cầu môi trường

- Node.js >= 18
- Một cụm MongoDB (khuyến nghị dùng [MongoDB Atlas](https://www.mongodb.com/atlas), miễn phí)

## Cài đặt

```bash
# 1. Clone project rồi vào thư mục gốc (nơi có package.json chứa script "dev")
cd TodoApp

# 2. Cài concurrently cho root (dùng để chạy song song backend + frontend)
npm install

# 3. Cài dependency riêng cho backend
cd backend
npm install
cd ..

# 4. Cài dependency riêng cho frontend
cd frontend
npm install
cd ..
```

## Cấu hình biến môi trường

Tạo file `backend/.env` với nội dung:

```dotenv
MONGODB_CONNECTIONSTRING=<chuỗi kết nối MongoDB Atlas của bạn>
PORT=5001
JWT_SECRET=<chuỗi bí mật ngẫu nhiên, xem cách sinh bên dưới>
JWT_REFRESH_SECRET=<chuỗi bí mật ngẫu nhiên khác, khác với JWT_SECRET>
```

**Không** thêm `NODE_ENV=production` khi chạy local — biến này chỉ nên có trên môi trường
deploy (Render), vì code chỉ bật CORS cho `http://localhost:5173` khi `NODE_ENV` **khác**
`production`.

Cách sinh nhanh 2 chuỗi bí mật ngẫu nhiên cho `JWT_SECRET`/`JWT_REFRESH_SECRET` (chạy lệnh
này 2 lần, lấy 2 kết quả khác nhau):

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

## Chạy dự án (development)

Đứng ở thư mục gốc (ngang hàng `backend/` và `frontend/`, nơi có `package.json` chứa script
`dev`):

```bash
npm run dev
```

Lệnh này chạy song song (nhờ `concurrently`):
- **Backend** tại `http://localhost:5001` (nodemon, tự restart khi sửa code)
- **Frontend** tại `http://localhost:5173` (Vite dev server, hot reload)

Chạy riêng từng phần nếu cần:

```bash
npm run dev:backend    # chỉ chạy backend
npm run dev:frontend   # chỉ chạy frontend
```

Mở `http://localhost:5173` trên trình duyệt — lần đầu sẽ tự chuyển tới `/login` vì chưa có
tài khoản, bấm **Đăng ký** để tạo tài khoản mới rồi đăng nhập.

## Build & chạy bản production (local)

```bash
npm run build   # cài dependency 2 phía + build frontend ra frontend/dist
npm start       # chạy backend ở chế độ production, tự phục vụ luôn frontend/dist
```

Khi đó nhớ đặt `NODE_ENV=production` trong `.env` để backend serve file tĩnh của frontend.

## Danh sách API chính

Toàn bộ endpoint (trừ `/api/auth/*`) đều yêu cầu header
`Authorization: Bearer <accessToken>`.

| Method | Endpoint | Chức năng |
|---|---|---|
| POST | `/api/auth/register` | Đăng ký tài khoản |
| POST | `/api/auth/login` | Đăng nhập, trả `accessToken` + `refreshToken` |
| POST | `/api/auth/refresh` | Cấp lại `accessToken` mới |
| POST | `/api/auth/logout` | Thu hồi `refreshToken` |
| GET/POST | `/api/tasks` | Lấy danh sách / tạo task |
| PUT/DELETE | `/api/tasks/:id` | Cập nhật / xóa task |
| GET/POST/PATCH/DELETE | `/api/tasks/:taskId/subtasks` | CRUD task con |
| PUT | `/api/tasks/:taskId/tags` | Gắn nhãn cho task |
| GET/POST | `/api/lists` | Lấy danh sách / tạo danh sách (list) |
| DELETE | `/api/lists/:id` | Xóa danh sách |
| GET/POST | `/api/tags` | Lấy / tạo nhãn |
| DELETE | `/api/tags/:id` | Xóa nhãn |
| GET | `/api/notifications` | Lấy lịch sử thông báo |
| PATCH | `/api/notifications/:id/read` | Đánh dấu thông báo đã đọc |

## Tech stack

| Lớp | Công nghệ |
|---|---|
| Frontend | React (Vite), TailwindCSS, Axios, react-router |
| Backend | Node.js, Express, Mongoose (ODM) |
| Xác thực | JWT (jsonwebtoken), bcryptjs |
| Cơ sở dữ liệu | MongoDB Atlas, Aggregation Framework |
| Triển khai | Render (Static Site + Web Service) |

## Triển khai (Deployment)

Dự án được deploy trên [Render](https://render.com) với 2 dịch vụ độc lập:

- **Static Site** (frontend): build bằng `npm run build`, phục vụ file tĩnh trong `dist/`.
- **Web Service** (backend): chạy bằng `npm start`, kết nối MongoDB Atlas qua biến môi
  trường `MONGODB_CONNECTIONSTRING`.

Các biến môi trường nhạy cảm (`MONGODB_CONNECTIONSTRING`, `JWT_SECRET`,
`JWT_REFRESH_SECRET`) được cấu hình trong phần **Environment Variables** của từng dịch vụ
trên Render, không commit lên Git. Mỗi lần push code lên nhánh `main`, Render tự động build
và deploy lại.

## Ghi chú

- Dữ liệu `Task`/`List` được cách ly theo từng người dùng (`userId`) — nếu bạn từng chạy
  bản trước khi có đăng nhập và còn task/list cũ trong DB, các task đó sẽ không hiện ra sau
  khi đăng nhập vì chưa có `userId`. Xem hướng xử lý ở mục "Migrate dữ liệu cũ" (nếu cần).