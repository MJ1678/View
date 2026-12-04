# HSE.HYI — ตัวเปิดแอป Google Apps Script

เว็บ static สำหรับ GitHub Pages รับลิงก์ผ่าน `?app=` แล้วแสดง Web App ในหน้าของ HSE.HYI

ที่อยู่เว็บของ repo นี้ (หลังเปิด GitHub Pages): https://mj1678.github.io/View/

## 1. เลือกรูปแบบโดเมน

ชื่อผู้ใช้/องค์กรของ GitHub ใช้จุดไม่ได้ จึงเลือกได้ 2 แบบ

| แบบ | สิ่งที่ต้องสร้าง | ที่อยู่เว็บ |
|---|---|---|
| A (สั้น) | Organization ชื่อ `hse-hyi` (ถ้ายังว่าง) และ repo `hse-hyi.github.io` | `https://hse-hyi.github.io/` |
| B (มีจุด) | repo ชื่อ `HSE.HYI` ในบัญชีของคุณ | `https://<ชื่อผู้ใช้>.github.io/HSE.HYI/` |

## 2. อัปโหลดและเปิด Pages

1. สร้าง repository แบบ Public ตามตารางด้านบน
2. อัปโหลด `index.html`, `app.js`, `config.js`, `style.css` ไว้ชั้นบนสุด
3. ไปที่ Settings → Pages → Source: *Deploy from a branch* → `main` / `(root)`
4. รอสักครู่แล้วเปิดที่อยู่เว็บ

## 3. ตั้งค่าฝั่ง Apps Script

```javascript
function doGet(e) {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('HSE.HYI')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}
```

จากนั้น Deploy → New deployment → Web app แล้วคัดลอกลิงก์ที่ลงท้าย `/exec`
ถ้าแก้โค้ดภายหลัง ให้ Manage deployments → แก้ไข → New version เพื่อใช้ลิงก์เดิม

`ALLOWALL` ทำให้เว็บใดก็ฝังแอปได้ แอปที่แก้ไขหรือลบข้อมูลจึงควรตรวจสิทธิ์ในฝั่งเซิร์ฟเวอร์ และมีขั้นยืนยันก่อนทำรายการ

## 4. วิธีใช้

- ลิงก์เต็ม: `…/?app=<ลิงก์ /exec ที่ encode แล้ว>` แอปเปิดเต็มจอทันที
- ชื่อย่อ (ไม่บังคับ): `…/?app=ชื่อย่อ` โดยเพิ่มแอปใน `config.js`
- สร้างลิงก์หลายรายการใน Google Sheets: `="https://mj1678.github.io/View/?app="&ENCODEURL(A2)`
- ส่งค่าเข้าแอป: เติม `&site=A` ฝั่งแอปอ่านด้วย `e.parameter.site`
- `credentialless: true` ใน `config.js` โหลดแอปโดยไม่ส่งคุกกี้ Google เหมาะกับแอปแบบ Anyone การจดจำค่าในเครื่องอาจไม่คงอยู่

ค่า `allowUnlisted: true` ทำให้ใครก็ใช้โดเมนนี้เปิดสคริปต์ของตัวเองได้ ตั้งเป็น `false` เพื่อจำกัดเฉพาะแอปในรายการ

## ข้อจำกัด

- ทุกอย่างใน repo เป็นสาธารณะ ห้ามใส่รหัสผ่านหรือ API key
- แอปที่บังคับล็อกอิน Google อาจแสดงใน iframe ไม่ได้
- กล้อง ไมโครโฟน และตำแหน่ง อาจถูกกรอบภายในของ Apps Script จำกัด ควรทดสอบบนมือถือจริง
- ลิงก์จริงของแอปที่ใช้ชื่อย่อยังดูได้ใน `config.js`
