describe('profile spec', () => {
    it('เยี่ยมชมโปรไฟล์ คลิก leaveall กรอกข้อมูลในช่อง search เปลี่ยน personalLeave เป็น sickLeave และเลือกช่วงเวลา วันนี้ ถึง พรุ่งนี้', () => {
      // 1. เยี่ยมชมหน้าเว็บ
      cy.visit('http://localhost:3000/newsmessage');
    
      // 2. ค้นหาและคลิกองค์ประกอบแรกที่มี class "profile"
      cy.get('.profile').first().click();
  
      // 3. ค้นหาและคลิกองค์ประกอบที่มี class "leaveall"
      cy.get('.leaveyour').click();
  
      
      cy.get('.search').type('LS00002');
  
      // 5. ตรวจสอบว่าข้อมูลถูกกรอกถูกต้อง
      cy.get('.search').should('have.value', 'LS00002');
  
   
      cy.get('.leaveType').select('personalLeave');
  
     
      cy.get('.anumut').select('wait');
  
      cy.get('.timeline').select('today');
  
      cy.wait(1000);
      cy.get('.leaveType').select('sickLeave');
      cy.wait(1000);
      cy.get('.leaveType').select('vacationLeave');
      cy.wait(1000);
      cy.get('.leaveType').select('other');
      
      cy.wait(1000);
      cy.get('.anumut').select('approve');
      cy.wait(1000);
      cy.get('.anumut').select('notApprove');
      cy.wait(1000);
      cy.get('.anumut').select('cancel');
  
      cy.wait(1000);
      cy.get('.timeline').select('thisMonth');
      cy.wait(1000);
      cy.get('.timeline').select('lastMonth');
      cy.wait(1000);
      cy.get('.timeline').select('thisYear');
      cy.wait(1000);
      cy.get('.timeline').select('period');
  
      cy.get('.startdate').should('be.visible');
      
      cy.get('.startdate').clear().type('2024-10-01');
      cy.get('.startdate').should('have.value', '2024-10-01');
      
      cy.get('.enddate').should('be.visible');
      
      cy.get('.enddate').clear().type('2024-10-31');
      cy.get('.enddate').should('have.value', '2024-10-31');
  
     
      
    });
  });
  