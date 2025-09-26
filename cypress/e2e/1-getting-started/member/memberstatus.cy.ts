describe('profile spec', () => {
    it('เยี่ยมชมโปรไฟล์ คลิก leaveall และคลิกที่เมนูรายการ datamember', () => {
      // 1. เยี่ยมชมหน้าเว็บ
      cy.visit('http://localhost:3000/newsmessage');
    
      // 2. ค้นหาและคลิกองค์ประกอบแรกที่มี class "profile"
      cy.get('.profile').first().click();
    
      // 3. ค้นหาและคลิกองค์ประกอบที่มี class "member"
      cy.get('.member').click();
    
      // 4. คลิกที่องค์ประกอบที่มี class "manages" ซึ่งเป็นปุ่ม dropdown menu ในตาราง
      cy.get('.manages').first().click(); // คลิกที่ปุ่มสามจุดในแถวแรกของตาราง
    
      // 5. รอให้เมนูโหลดและคลิกที่รายการที่มี class "datamember"
      cy.wait(1000); // รอให้เมนูแสดงผล
      cy.get('.datamember').first().click(); // คลิกที่รายการ datamember ตัวแรก
cy.wait(1000);
      cy.get('.status').click();
      cy.get('.statussubmit').click();
      
    });
  });
  