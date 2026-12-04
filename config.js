window.HSE_CONFIG = {
  // true = เปิดลิงก์ Apps Script ใดก็ได้ผ่าน ?app=
  allowUnlisted: true,

  // true = โหลดแอปโดยไม่ส่งคุกกี้ Google (เลี่ยงปัญหาล็อกอินหลายบัญชี)
  // เปลี่ยนเป็น false ถ้าแอปของคุณต้องใช้บัญชี Google ของผู้เปิด
  credentialless: true,

  // ลิงก์ /exec ของ title-service.gs เพื่อดึงชื่อแอปอัตโนมัติ (เว้นว่าง = ปิด)
  titleService: "",

  // ไม่บังคับ: ตั้งชื่อย่อให้บางแอป
  apps: {}
};
