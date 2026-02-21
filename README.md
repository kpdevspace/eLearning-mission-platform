# Full Mission Platform (MVP v1)

ระบบ e-learning เวอร์ชันต่อยอดจาก webapp เดิม โดยมี login และเก็บ progress รายคน

## ฟีเจอร์ใน MVP นี้
- Login ครู/นักเรียน (mock users)
- แสดง Mission 1-10
- ติ๊กสถานะ completed ต่อ mission ต่อผู้ใช้
- ส่งงานราย mission (นักเรียน)
- Dashboard สรุปภาพรวมทั้งห้อง (ครู)
- บันทึกข้อมูลลงไฟล์ `data/db.json`
- API พร้อมต่อยอดเป็นระบบจริง

## รันระบบ
```bash
cd SwiftUI/Build_1_Real_App_in_10_Missions/platform
node server.js
```

เปิดใช้งาน:
- http://localhost:8787

## บัญชีทดลอง
- ครู: `teacher` / `1234`
- นักเรียน: `student01` / `1234`

## โครง API (MVP)
- `POST /api/auth/login`
- `GET /api/missions`
- `GET /api/users?role=student`
- `GET /api/progress?userId=...`
- `POST /api/progress`
- `GET /api/submissions?userId=...&missionId=...`
- `POST /api/submissions`
- `GET /api/dashboard/summary`

## Next (Phase 3)
- rubric scoring
- export report
- assignment attachment/file upload
