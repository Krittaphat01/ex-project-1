describe('formleave spec', () => {
    it('selects a leave option, sets start and end date, and submits the form', () => {
      // 1. เยี่ยมชมหน้าเว็บ
      cy.visit('http://localhost:3000/newsmessage');
      
      // 2. ค้นหาและคลิกที่องค์ประกอบแรกที่มี class "formleave"
      cy.get('.formleave').first().click();
      
      // 3. ค้นหา <Select> ที่มี class "selectformleave" และเลือกตัวเลือกที่ต้องการ
      cy.get('.selectformleave').select('vacationLeave');  // เลือก 'ลาป่วย'
      
      // 4. ตรวจสอบว่าตัวเลือกที่เลือกถูกต้อง
      cy.get('.selectformleave').should('have.value', 'vacationLeave');
      
      // 5. ตรวจสอบว่า <Input> สำหรับการเลือกวันเริ่มต้นการลาแสดงขึ้นมา
      cy.get('.leaveDateStart').should('be.visible');
      
      // 6. กรอกข้อมูลใน <Input> วันที่เริ่มต้น
      cy.get('.leaveDateStart').type('2024-10-24T10:00');
      
      // 7. ตรวจสอบว่าเวลาที่เลือกถูกต้อง
      cy.get('.leaveDateStart').should('have.value', '2024-10-24T10:00');
      
      // 8. ตรวจสอบว่า <Input> วันที่สิ้นสุดการลาแสดงขึ้นมา
      cy.get('.leaveDateEnd').should('be.visible');
      
      // 9. กรอกข้อมูลใน <Input> วันที่สิ้นสุด
      cy.get('.leaveDateEnd').type('2024-10-25T18:00');
      
      // 10. ตรวจสอบว่าเวลาที่เลือกถูกต้อง
      cy.get('.leaveDateEnd').should('have.value', '2024-10-25T18:00');
      
      // 11. คลิกปุ่ม 'บันทึกข้อมูล'
      cy.get('.btn-submit').click();
  
      // 12. ตรวจสอบผลลัพธ์หลังจากบันทึกข้อมูล (หากมี เช่น การเปลี่ยนเส้นทางหรือข้อความแจ้งเตือน)
      // ตัวอย่าง: ตรวจสอบว่ามีข้อความยืนยันหรือเปลี่ยนหน้า
      
    });
  });
  