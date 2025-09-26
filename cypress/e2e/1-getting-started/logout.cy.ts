describe('profile spec', () => {
    it('เยี่ยมชมโปรไฟล์ คลิก leaveall กรอกข้อมูลในช่อง search เปลี่ยนข้อมูลและวันเกิด', () => {
      // 1. เยี่ยมชมหน้าเว็บ
      cy.visit('http://localhost:3000/newsmessage');
    
      // 2. ค้นหาและคลิกองค์ประกอบแรกที่มี class "profile"
      cy.get('.profile').first().click();
  
      // 3. ค้นหาและคลิกองค์ประกอบที่มี class "profileuser"
      cy.get('.profileuser').click();
  
      // 4. ค้นหาและคลิกองค์ประกอบที่มี class "personal"
      cy.get('.logout').click();
  
      // 5. ค้นหาและคลิกองค์ประกอบที่มี class "edit"
      cy.get('.surelogout').click();
      
     
    });
  });
  