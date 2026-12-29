(function () {
  "use strict";
  var lang = (document.cookie.match(/(?:^|;\s*)powerpos_lang=([^;]+)/) || [])[1] || "en";
  if (lang !== "th") return;
  var dict = {
    "Overview":"ภาพรวม","Point of Sale":"หน้าร้าน","Sales":"การขาย","Reports":"รายงาน","Products":"สินค้า",
    "Import Images":"นำเข้ารูปภาพ","Export ZIP":"ส่งออก ZIP","Categories":"หมวดหมู่","Kitchen printer":"เครื่องพิมพ์ครัว",
    "Shops":"ร้านค้า","Team":"ทีมงาน","Expiry calendar":"ปฏิทินหมดอายุ","Log out":"ออกจากระบบ","My profile":"โปรไฟล์ของฉัน",
    "Dashboard":"แดชบอร์ด","Workspace":"พื้นที่ทำงาน","Manage":"จัดการ","Current shop":"ร้านปัจจุบัน","Search":"ค้นหา",
    "Search products":"ค้นหาสินค้า","Search or scan a barcode…":"ค้นหาหรือสแกนบาร์โค้ด…","All items":"สินค้าทั้งหมด",
    "Current order":"ออเดอร์ปัจจุบัน","Cart":"ตะกร้า","Subtotal":"ยอดรวมย่อย","Total":"ยอดรวม","Discount":"ส่วนลด",
    "Add a discount":"เพิ่มส่วนลด","Hold":"พักบิล","Kitchen":"ครัว","Charge":"ชำระเงิน","Clear":"ล้าง",
    "Take payment":"รับชำระเงิน","Amount due":"ยอดที่ต้องชำระ","Cash":"เงินสด","Card":"บัตร","QR / transfer":"QR / โอน",
    "Cash received":"รับเงินสด","Change":"เงินทอน","Note":"หมายเหตุ","Email receipt":"อีเมลใบเสร็จ",
    "Complete sale":"ชำระเงินเสร็จสิ้น","Cancel":"ยกเลิก","Print bill":"พิมพ์บิล","Final receipt":"ใบเสร็จสุดท้าย",
    "Add product":"เพิ่มสินค้า","Edit":"แก้ไข","Save":"บันทึก","Delete":"ลบ","Archive":"เก็บถาวร","Restore":"คืนค่า",
    "Active":"ใช้งาน","Archived":"เก็บถาวร","Stock":"สต็อก","Price":"ราคา","Barcode":"บาร์โค้ด","Description":"รายละเอียด",
    "Category":"หมวดหมู่","Unit":"หน่วย","Cost":"ต้นทุน","Image":"รูปภาพ","Status":"สถานะ","Actions":"การกระทำ",
    "Name":"ชื่อ","Phone":"โทรศัพท์","Email":"อีเมล","Address":"ที่อยู่","Shop name":"ชื่อร้าน","Shop code":"รหัสร้าน",
    "Username":"ชื่อผู้ใช้","Password":"รหัสผ่าน","Full name":"ชื่อเต็ม","Role":"บทบาท","Administrator":"ผู้ดูแลระบบ",
    "Manager":"ผู้จัดการ","Cashier":"แคชเชียร์","No items yet":"ยังไม่มีสินค้า","No results":"ไม่พบผลลัพธ์",
    "Loading":"กำลังโหลด","Today":"วันนี้","Yesterday":"เมื่อวาน","This month":"เดือนนี้","New sale":"ขายใหม่",
    "Open register":"เปิดหน้าร้าน","Receipt":"ใบเสร็จ","Print":"พิมพ์","Back to register":"กลับไปหน้าร้าน",
    "All sales":"การขายทั้งหมด","Expires":"หมดอายุ","Approve shop":"อนุมัติร้าน","Shop expiry":"วันหมดอายุร้าน"
  };
  var attrs = ["placeholder","title","aria-label"];
  function trText(text) {
    var t = text.trim();
    if (!t || !dict[t]) return text;
    return text.replace(t, dict[t]);
  }
  function walk(root) {
    if (!root) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var n;
    while ((n = walker.nextNode())) {
      if (!n.parentElement || /^(SCRIPT|STYLE|CODE|PRE)$/.test(n.parentElement.tagName)) continue;
      n.nodeValue = trText(n.nodeValue);
    }
    if (root.querySelectorAll) {
      root.querySelectorAll("[placeholder],[title],[aria-label]").forEach(function (el) {
        attrs.forEach(function (a) { if (el.getAttribute(a) && dict[el.getAttribute(a).trim()]) el.setAttribute(a, dict[el.getAttribute(a).trim()]); });
      });
    }
  }
  walk(document.body);
  new MutationObserver(function (mutations) {
    mutations.forEach(function (m) { m.addedNodes.forEach(function (n) { if (n.nodeType === 1 || n.nodeType === 3) walk(n); }); });
  }).observe(document.body, { childList: true, subtree: true });
})();
