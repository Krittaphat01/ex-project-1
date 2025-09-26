describe('Login Test', () => {
    it('Logs in successfully', () => {
      // 1. เยี่ยมชมหน้า newsmessage
      cy.visit('http://localhost:3000/newsmessage')
  
      // 2. ค้นหาและคลิกที่รูปภาพ
      cy.get('img[src="https://firebasestorage.googleapis.com/v0/b/lucas-strategy-company-dev.appspot.com/o/ImagesMessage%2F454234749_122122773074342663_1140208426380822887_n.jpg?alt=media&token=b50eca43-6c5b-478d-a7e2-224a0e75169a"]')
        .click()
  
      // 3. ตรวจสอบว่าถูกนำไปยังหน้า newsmessage
      cy.url().should('include', '/newsmessage')
    })
  })
  