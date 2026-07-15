# สอบ Project จบ ในวันศุกร์

Static HTML Side Project สำหรับอ่านและซ้อมตอบสอบ Backup Production โดยไม่เชื่อมต่อ Production API หรือ Environment ใด ๆ

## เว็บไซต์

<https://chokky-education.github.io/project-defense-friday/>

## เปิดใช้งาน

```bash
cd "/Users/chokkyeiei/Desktop/New Production 09.03 สำเนา/project-defense-friday"
npm start
```

จากนั้นเปิด `http://127.0.0.1:4173`

## ตรวจสอบ

```bash
npm test
```

## การแยกจาก Production

- ทุกไฟล์อยู่ภายใน Folder นี้
- ไม่มี dependency ร่วมกับ `backup-production-app`
- ไม่มี Network request, API key หรือข้อมูลลูกค้าจริง
- Progress เก็บใน Browser `localStorage` เท่านั้น
- Static server อนุญาตให้อ่านเฉพาะไฟล์ภายใน Folder นี้และฟังเฉพาะ `127.0.0.1`
