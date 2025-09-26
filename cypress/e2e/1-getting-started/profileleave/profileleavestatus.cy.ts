describe('profile spec', () => {
  it('เยี่ยมชมโปรไฟล์ คลิก leaveall กรอกข้อมูลในช่อง search และคลิกสถานะอนุมัติ', () => {
    // 1. เยี่ยมชมหน้าเว็บ
    cy.visit('http://localhost:3000/newsmessage');
  
    // 2. ค้นหาและคลิกองค์ประกอบแรกที่มี class "profile"
    cy.get('.profile').first().click();

    // 3. ค้นหาและคลิกองค์ประกอบที่มี class "leaveall"
    cy.get('.leaveall').click();

    // 4. กรอกข้อมูล 'LS0045155' ในช่องที่มี class "search"


    // 5. ค้นหาองค์ประกอบที่มี class "status-badge" ที่มีข้อความ "อนุมัติ" และบังคับคลิกด้วย force: true
    cy.get('.status-badge').contains('อนุมัติ').click({ force: true });
  });
});
