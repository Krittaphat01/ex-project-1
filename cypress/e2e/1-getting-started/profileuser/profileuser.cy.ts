describe('profile spec', () => {
    it('เยี่ยมชมโปรไฟล์ คลิก leaveall กรอกข้อมูลในช่อง search เปลี่ยนข้อมูลและวันเกิด', () => {
      // 1. เยี่ยมชมหน้าเว็บ
      cy.visit('http://localhost:3000/newsmessage');
    
      // 2. ค้นหาและคลิกองค์ประกอบแรกที่มี class "profile"
      cy.get('.profile').first().click();
  
      // 3. ค้นหาและคลิกองค์ประกอบที่มี class "profileuser"
      cy.get('.profileuser').click();
  
      // 4. ค้นหาและคลิกองค์ประกอบที่มี class "personal"
      cy.get('.personal').click();
  
      // 5. ค้นหาและคลิกองค์ประกอบที่มี class "edit"
      cy.get('.edit').click();
  
      // 6. ค้นหาช่อง input ที่มี class "name", ล้างค่า และพิมพ์คำว่า 'รัฐติกรณ์'
      cy.get('.name').clear().type('Luca');
      cy.get('.name').should('have.value', 'Luca');
  
      // 7. ค้นหาช่อง input ที่มี class "lname", ล้างค่า และพิมพ์คำว่า 'จินะกาศ'
      cy.get('.lname').clear().type('Admin');
      cy.get('.lname').should('have.value', 'Admin');
  
      // 8. ค้นหาช่อง input ที่มี class "nickname", ล้างค่า และพิมพ์คำว่า 'โอม'
      cy.get('.nickname').clear().type('Developer');
      cy.get('.nickname').should('have.value', 'Developer');

     
  
      // 9. ค้นหาช่อง input ที่มี class "date", ล้างค่า และเปลี่ยนวันเกิดเป็น 11/11/2002
      cy.get('.date').clear().type('1998-10-10');
      cy.get('.date').should('have.value', '1998-10-10');

      cy.get('.ssid').clear().type('1510141425187');
      cy.get('.ssid').should('have.value', '1510141425187');

      cy.wait(1000);
      cy.get('.submit').click();
       
     
    });
  });
  