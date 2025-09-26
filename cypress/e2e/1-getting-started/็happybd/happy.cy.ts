describe('profile spec', () => {
    it('กรอกข้อมูลพนักงานในฟอร์ม', () => {
      cy.visit('http://localhost:3000/newsmessage');
      
      cy.get('.profile').first().click();
  
      cy.get('.hbd').click();
  
      cy.get('.hbdfriend').click();

      cy.get('.wordhbd').should('be.visible').type('HBD my friend');
      
      // 12. ตรวจสอบว่าข้อความที่กรอกถูกต้อง
      cy.get('.wordhbd').should('have.value', 'HBD my friend');
      cy.get('.btn-submit').click();
     
    });
  });
  