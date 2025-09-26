describe('timeclock spec', () => {
    it('dsah', () => {
      // 1. เข้าเยี่ยมชมหน้าเว็บ
      cy.visit('http://localhost:3000/newsmessage')
      
      // 2. ค้นหาและคลิกที่องค์ประกอบแรกที่มี class "timeclock"
      cy.get('.timeclock').first().click()
  
      // 3. ค้นหาและคลิกที่องค์ประกอบที่มี class "clock-in"
      cy.get('.clock-in').click()
  
      // 4. ค้นหาและคลิกที่องค์ประกอบที่มี class "clock-out"
      cy.get('.clock-out').click()
  
      // 5. รีเฟรชหน้า
      cy.reload()
  
      // 6. แสดงหน้าโดยไม่ทำอะไรเพิ่มเติม
      cy.get('.timeclock').first().click()
    })
  })
  