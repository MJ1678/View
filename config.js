// แก้ไฟล์นี้ไฟล์เดียวเพื่อเพิ่มแอป
window.HSE_CONFIG = {
  // true  = ลิงก์ที่ไม่อยู่ในรายการเปิดได้ หลังผู้ใช้กดยืนยัน
  // false = เปิดได้เฉพาะแอปในรายการ (แนะนำเมื่อใส่รายการครบแล้ว)
  allowUnlisted: true,

  apps: {
    // ชื่อย่อ: ใช้เปิดด้วย ?app=ชื่อย่อ
    // "checklist": {
    //   title: "แบบตรวจความปลอดภัย",
    //   url: "https://script.google.com/macros/s/ใส่_DEPLOYMENT_ID/exec",
    //   permissions: ["geolocation"]   // เลือกได้: camera, microphone, geolocation, clipboard-write
    // },
  }
};
