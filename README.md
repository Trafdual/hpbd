# 🎁 Birthday Gift — React CRA

Một mini-project chúc mừng sinh nhật bằng React + CSS thuần.

## Chạy project

```bash
npm install
npm start
```

Sau đó mở `http://localhost:3000`.

## Build production

```bash
npm run build
```

## Tính năng

- 5 lớp hộp quà.
- Click từng hộp để mở lớp tiếp theo.
- CSS animation cho hộp, ánh sáng và background.
- Bánh sinh nhật CSS.
- 5 ngọn nến có animation.
- Phát hiện tiếng thổi bằng microphone nếu trình duyệt hỗ trợ.
- Có nút fallback để tắt nến nếu không muốn cấp quyền microphone.
- Confetti sau khi thổi nến.
- Lời chúc sinh nhật.
- Responsive desktop / tablet / mobile.
- Hỗ trợ `prefers-reduced-motion`.

## Lưu ý microphone

Microphone thường yêu cầu HTTPS hoặc localhost. Khi deploy, hãy dùng HTTPS.

Bạn có thể sửa lời chúc trong `src/App.jsx`, component `BirthdayMessage`.
