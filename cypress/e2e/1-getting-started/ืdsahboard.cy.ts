describe('dsahbaoard spec', () => {
    it('dsah', () => {
      // Visit the web page
      cy.visit('http://localhost:3000/newsmessage')
      cy.get('.dashboard').first().click()


    })

  })