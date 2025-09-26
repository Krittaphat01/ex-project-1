describe('profile spec', () => {
    it('เยี่ยมชมโปรไฟล์ คลิก leaveall กรอกข้อมูลในช่อง search เปลี่ยนข้อมูลและวันเกิด', () => {
      // 1. เยี่ยมชมหน้าเว็บ
      cy.visit('http://localhost:3000/newsmessage');
    
      // 2. ค้นหาและคลิกองค์ประกอบแรกที่มี class "profile"
      cy.get('.profile').first().click();
  
      // 3. ค้นหาและคลิกองค์ประกอบที่มี class "profileuser"
      cy.get('.profileuser').click();
  
      // 4. ค้นหาและคลิกองค์ประกอบที่มี class "personal"
      cy.get('.contact').click();
      cy.get('.editcontact').click();
      // 5. ค้นหาและคลิกองค์ประกอบที่มี class "edit"

      cy.get('.home').clear().type('49 Soi 12, ตำบลช้างเผือก อำเภอเมืองเชียงใหม่ เชียงใหม่ 50300');
      cy.get('.home').should('have.value', '49 Soi 12, ตำบลช้างเผือก อำเภอเมืองเชียงใหม่ เชียงใหม่ 50300');

      cy.get('.phone').clear().type(' 052 005 345');
      cy.get('.phone').should('have.value', ' 052 005 345');
     
      cy.get('.line').clear().type('@LucasStrategy');
      cy.get('.line').should('have.value', '@LucasStrategy');
       
      cy.get('.email').clear().type('contact@ls.co.th');
      cy.get('.email').should('have.value', 'contact@ls.co.th');

cy.wait(1000);

      cy.get('.submitcontact').click();
      
     
    });
  });
  