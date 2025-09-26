describe('profile spec', () => {
  it('เยี่ยมชมโปรไฟล์ คลิกกล่อง addnews พิมพ์ใน sectionhead อัปโหลดรูปภาพ และคลิกบันทึก', () => {
    // 1. เยี่ยมชมหน้าเว็บ
    cy.visit('http://localhost:3000/newsmessage');

    // 2. ค้นหาและคลิกองค์ประกอบแรกที่มี class "profile"
    cy.get('.profile').first().click();

    // 3. ค้นหาและคลิกกล่องที่มี class "addnews"
    cy.get('.addnews').click();

    // 4. พิมพ์ 'testcypess' ใน input หรือ textarea ที่มี class "sectionhead"
    cy.get('.sectionhead').type('testcypess');
    cy.get('.sectionhead').should('have.value', 'testcypess');

    // 5. พิมพ์ 'longtestcypess' ใน input หรือ textarea ที่มี class "sectionheadlong"
    cy.get('.sectionheadlong').type('longtestcypess');
    cy.get('.sectionheadlong').should('have.value', 'longtestcypess');

    // 6. พิมพ์ 'lao ma long test gun ter' ใน input ที่มี class "sections"
    cy.get('.sections').type('lao ma long test gun ter');
    cy.get('.sections').should('have.value', 'lao ma long test gun ter');

    // 7. อัปโหลดรูปภาพโดยใช้ input ที่มี id "imgInput"
    const imagePath = '454234749_122122773074342663_1140208426380822887_n.jpg'; // ตรวจสอบว่ามีไฟล์รูปภาพในโฟลเดอร์ 'cypress/fixtures'
    cy.get('#imgInput').attachFile(imagePath);

    // 8. ตรวจสอบว่ามีการแสดงรูปภาพใน DOM
    cy.get('img').should('be.visible');  // ตรวจสอบว่ารูปภาพถูกเพิ่มใน DOM และแสดงผล

    // 9. ค้นหาและคลิกปุ่ม "save" ที่มี class "save"
    cy.get('.save').click();

    cy.get('.saveadd').click();
    // 10. ตรวจสอบผลลัพธ์หลังจากคลิกบันทึก (เช่น การเปลี่ยนหน้า, ข้อความแจ้งเตือน)
    // คุณสามารถเพิ่มการตรวจสอบเพิ่มเติมที่นี่ เช่น:
    // cy.get('.success-message').should('be.visible');
  });
});
