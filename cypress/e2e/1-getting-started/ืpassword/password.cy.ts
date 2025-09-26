describe('profile spec', () => {
    it('เยี่ยมชมโปรไฟล์ คลิก leaveall กรอกข้อมูลในช่อง search เปลี่ยนข้อมูลและวันเกิด', () => {
      // 1. เยี่ยมชมหน้าเว็บ
      cy.visit('http://localhost:3000/newsmessage');
    
      // 2. ค้นหาและคลิกองค์ประกอบแรกที่มี class "profile"
      cy.get('.profile').first().click();
  
      // 3. ค้นหาและคลิกองค์ประกอบที่มี class "profileuser"
      cy.get('.profileuser').click();
  
      cy.get('.password').click();
      cy.get('.resetpassword').click();
     
      cy.get('.oldpassword').clear().type('za123456789');
      cy.get('.oldpassword').should('have.value', 'za123456789');

      cy.get('.newpassword').clear().type('za123456789');
      cy.get('.newpassword').should('have.value', 'za123456789');
      cy.get('.newpassword2').clear().type('za123456789');
      cy.get('.newpassword2').should('have.value', 'za123456789');
      

      cy.wait(1000);
        cy.get('.submitpassword').click();
     
    });
  });
  