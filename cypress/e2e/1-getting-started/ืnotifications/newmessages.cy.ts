describe('MenuNotify test', () => {
    it('คลิกที่ปุ่มแจ้งเตือน (MenuNotify) และคลิกที่ข่าวประชาสัมพันธ์ใน inbox', () => {
      // 1. เยี่ยมชมหน้าเว็บ
      cy.visit('http://localhost:3000/newsmessage');
      
      // 2. ค้นหาและคลิกที่องค์ประกอบที่มี class "notifications"
      cy.get('.notifications .menu-button').click();
  
      // 3. รอให้ inbox ปรากฏและคลิกที่องค์ประกอบที่มี class "inbox"
      cy.wait(1000); // รอให้เมนูการแจ้งเตือนแสดง (ปรับเวลาได้ตามความเหมาะสม)
      cy.get('.inbox').first().click(); // คลิกที่ข่าวประชาสัมพันธ์แรกใน inbox
      cy.wait(1000);
    });
  });
  