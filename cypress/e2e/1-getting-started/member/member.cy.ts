describe('profile spec', () => {
    it('กรอกข้อมูลพนักงานในฟอร์ม', () => {
      // 1. เยี่ยมชมหน้าเว็บ
      cy.visit('http://localhost:3000/newsmessage');
      
      // 2. ค้นหาและคลิกองค์ประกอบแรกที่มี class "profile"
      cy.get('.profile').first().click();
  
      // 3. ค้นหาและคลิกองค์ประกอบที่มี class "member"
      cy.get('.member').click();
  
      // 4. คลิกที่องค์ประกอบที่มี class "addEmployee"
      cy.get('.addEmployee').click();
  
      // 5. กรอกข้อมูลลงในฟอร์มพนักงาน
      cy.get('.input-fname').type('สมชาย'); // กรอกชื่อ
      cy.get('.input-lname').type('ใจดี'); // กรอกนามสกุล
      cy.get('.input-nickname').type('ชาย'); // กรอกชื่อเล่น
  
      // กรอกข้อมูลอื่นๆ เช่น ตำแหน่ง, แผนก, role
      cy.get('.form-control.role select').select('Employee'); // เลือก role
      cy.get('.form-control.department select').select('Develop'); // เลือกแผนก
      cy.get('.form-control.position input').type('นักพัฒนา'); // กรอกตำแหน่ง
      cy.get('.input-eid').type('LS0001414');
     
      cy.get('form').submit();

      cy.get('.email').type('test1150@hotmail.com');
      cy.get('.password').type('za123456789');
      cy.get('.createAccount').click();


     
    });
  });
  