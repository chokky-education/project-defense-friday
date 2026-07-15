# สอบ Project จบ ในวันศุกร์ — Design

## เป้าหมาย

สร้างเว็บอ่านและซ้อมตอบสอบแบบออฟไลน์สำหรับ Project Backup Production โดยเน้นคำถามที่อาจารย์เปิดโค้ดถามสด ได้แก่ โค้ดทำอะไร ทำไมต้องมี ถ้าเอาออกจะเกิดอะไร และเหตุผลของการเลือก Tech Stack

## ขอบเขตความปลอดภัย

- เว็บอยู่ใน `project-defense-friday/` เท่านั้น
- ไม่ import, modify หรือใช้ environment จาก `backup-production-app/`
- ไม่มี API, credential, production URL หรือข้อมูลลูกค้าจริง
- ใช้ HTML, CSS และ JavaScript แบบ Static ไม่มี dependency ภายนอก
- Progress เก็บเฉพาะใน `localStorage` ของ Browser

## Visual thesis

พื้นที่บัญชาการก่อนสอบที่นิ่ง จริงจัง และอ่านเร็ว: พื้นหมึกเข้ม ตัวอักษรกระดาษอุ่น เส้นแบ่งแบบสมุดวิศวกรรม และสีส้มอำพันเพียงสีเดียวสำหรับสิ่งที่ต้องลงมือทำ

## Content plan

1. ภาพรวม: วันสอบ เป้าหมายวันนี้ สคริปต์แนะนำ Project 1 นาที และ Flow หลัก
2. Tech Stack: เหตุผล ทางเลือก ข้อแลกเปลี่ยน และผลเมื่อถอดแต่ละเทคโนโลยี
3. Code Defense: ไฟล์สำคัญพร้อมสูตรตอบ ทำไมต้องมี และถ้าเอาออกจะเกิดอะไร
4. Demo: ลำดับสาธิต เส้นทางสำรอง และ Checklist ก่อนสอบ
5. Mock Exam: สุ่มคำถาม เปิดแนวตอบ และประเมินความมั่นใจ

## Interaction thesis

- เปลี่ยน Workspace ผ่าน Navigation โดยรักษาตำแหน่งและ Progress
- เปิดคำตอบแบบ Reveal เพื่อบังคับให้คิดก่อนอ่าน
- แถบความพร้อมเคลื่อนตาม Checklist และระดับความมั่นใจ โดยลด Motion อัตโนมัติเมื่อผู้ใช้ตั้ง `prefers-reduced-motion`

## Responsive และ Accessibility

- ใช้งานได้ตั้งแต่ 320px ถึง Desktop
- Tap target อย่างน้อย 44px
- Navigation มีสถานะ `aria-current`
- Accordion และ Reveal ใช้ปุ่มจริง พร้อม `aria-expanded`
- Focus state มองเห็นชัด และใช้โครงสร้าง Heading ตามลำดับ
