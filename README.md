# ตัวเปิดแอป Google Apps Script

เว็บ static สำหรับ GitHub Pages รับลิงก์ผ่าน `?app=` แล้วแสดง Web App เต็มจอ

ที่อยู่เว็บของ repo นี้ (หลังเปิด GitHub Pages): https://mj1678.github.io/View/

## 1-2. การเผยแพร่

Settings → Pages → Source: *Deploy from a branch* → `main` / `(root)`

## 3. ตั้งค่าฝั่ง Apps Script

```javascript
function doGet(e) {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('ชื่อแอป')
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

## ชื่อบนแท็บเบราว์เซอร์

เบราว์เซอร์ไม่ให้ตัวเปิดแอปอ่านชื่อจาก Apps Script เอง เลือกได้ 2 วิธี

1. ให้แอปส่งชื่อมา: เพิ่มใน `Index.html` ของแอป แล้ว deploy เวอร์ชันใหม่

```html
<script>
  window.top.postMessage({ webAppTitle: 'ชื่อแอป' }, 'https://mj1678.github.io');
</script>
```

2. ใส่ชื่อในลิงก์: เติม `&title=ชื่อที่ encode แล้ว`
   ใน Google Sheets: `="https://mj1678.github.io/View/?app="&ENCODEURL(A2)&"&title="&ENCODEURL(B2)`

## ดึงชื่อแอปอัตโนมัติ (แนะนำ)

1. สร้างโปรเจกต์ Apps Script ใหม่ วางโค้ดจาก `title-service.gs`
2. Deploy → Web app → Execute as: **Me**, Who has access: **Anyone**
3. ใส่ลิงก์ `/exec` ที่ได้ใน `titleService` ของ `config.js`

ใช้ได้กับแอปที่เปิดแบบ Anyone และตั้งชื่อด้วย `.setTitle()`

## ข้อจำกัด

- ทุกอย่างใน repo เป็นสาธารณะ ห้ามใส่รหัสผ่านหรือ API key
- แอปที่บังคับล็อกอิน Google อาจแสดงใน iframe ไม่ได้
- กล้อง ไมโครโฟน และตำแหน่ง อาจถูกกรอบภายในของ Apps Script จำกัด ควรทดสอบบนมือถือจริง
- ลิงก์จริงของแอปที่ใช้ชื่อย่อยังดูได้ใน `config.js`
