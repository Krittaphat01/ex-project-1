describe('profile spec', () => {
    it('เยี่ยมชมโปรไฟล์ คลิก leaveall และคลิกที่เมนูรายการ datamember พร้อมกรอกข้อมูลในฟอร์ม', () => {
      // 1. เยี่ยมชมหน้าเว็บ
      cy.visit('http://localhost:3000/newsmessage');
    
      // 2. ค้นหาและคลิกองค์ประกอบแรกที่มี class "profile"
      cy.get('.profile').first().click();
    
      // 3. ค้นหาและคลิกองค์ประกอบที่มี class "member"
      cy.get('.member').click();
    
      // 4. คลิกที่องค์ประกอบที่มี class "manages" ซึ่งเป็นปุ่ม dropdown menu ในตาราง
      cy.get('.manages').first().click(); // คลิกที่ปุ่มสามจุดในแถวแรกของตาราง
    
      // 5. รอให้เมนูโหลดและคลิกที่รายการที่มี class "datamember"
      cy.get('.datamember').first().click(); // คลิกที่รายการ datamember ตัวแรก

      // 6. คลิกปุ่ม edit
      cy.get('.edit').click();

      // 7. กรอกข้อมูลในฟอร์มทีละฟิลด์
      cy.get('.ssid').clear().type('LS001150');
      cy.get('.ssid').should('have.value', 'LS001150');

      cy.get('.name').clear().type('รัฐติกรณ์');
      cy.get('.name').should('have.value', 'รัฐติกรณ์');

      cy.get('.lname').clear().type('จินะกาศ');
      cy.get('.lname').should('have.value', 'จินะกาศ');

      cy.get('.nickname').clear().type('โอม');
      cy.get('.nickname').should('have.value', 'โอม');

      cy.get('.department').clear().type('Develop');
      cy.get('.department').should('have.value', 'Develop');

      cy.get('.position').clear().type('Manager');
      cy.get('.position').should('have.value', 'Manager');

      cy.get('.address').clear().type('123 Main St, Bangkok');
      cy.get('.address').should('have.value', '123 Main St, Bangkok');

      cy.get('.phone').clear().type('0801234567');
      cy.get('.phone').should('have.value', '0801234567');

      cy.get('.emailcontact').clear().type('test@example.com');
      cy.get('.emailcontact').should('have.value', 'test@example.com');

      cy.get('.lineid').clear().type('line123');
      cy.get('.lineid').should('have.value', 'line123');

     
      cy.get('.dob').clear().type('2002-11-11');
      cy.get('.dob').should('have.value', '2002-11-11');

      cy.get('.submitmember').click();
    });
});
