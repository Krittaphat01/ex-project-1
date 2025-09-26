describe('Login Test', () => {
  it('Logs in successfully', () => {
    // 1. เยี่ยมชมหน้า Login
    cy.visit('http://localhost:3000/login')

    // 2. ค้นหา input สำหรับ Email
    cy.get('input[type="Email"]')
      // 3. พิมพ์ Email
      .type('test1@hotmail.com')
      // 4. ตรวจสอบว่า Email ถูกพิมพ์ลงในฟิลด์เรียบร้อย
      .should('have.value', 'test1@hotmail.com')

    // 5. ค้นหา input สำหรับ Password
    cy.get('input[type="Password"]')
      // 6. พิมพ์ Password
      .type('za123456789')
      // 7. ตรวจสอบว่า Password ถูกพิมพ์ลงในฟิลด์เรียบร้อย
      .should('have.value', 'za123456789')

    // 8. ค้นหาและตรวจสอบปุ่ม "เข้าสู่ระบบ"
    cy.contains('button', 'เข้าสู่ระบบ').click()

    // 9. ตรวจสอบว่าเราถูกเปลี่ยนเส้นทางไปยังหน้า newsmessage หลังจากเข้าสู่ระบบสำเร็จ
    cy.url().should('include', '/newsmessage')
  })
})
