/// <reference types="Cypress" />

/*
Tekoälyn käyttö:
Kysyin tekoälyltä kuinka poiston vahvistamisen voi hyväksyä.
*/

describe('Todo app', () => {
  beforeEach(() => {
    cy.visit('/');
    // Clear localStorage before each test for isolation
    cy.clearLocalStorage();
  });

  it('creates a new task, displays it in the list and verifies its contents', () => {
    // Fill in the form
    cy.get('#topic').type('Testitaski').should('have.value', 'Testitaski');
    cy.get('#description')
      .type('Testitaskin kuvaus')
      .should('have.value', 'Testitaskin kuvaus');

    // Submit the form
    cy.get('#save-btn').click();

    // Verify the task appears in the list
    cy.get('#task-list').should('be.visible');
    cy.get('#task-list .task').should('have.length', 1);

    // Check the task contains correct content
    cy.get('#task-list .task')
      .first()
      .within(() => {
        cy.get('.title').should('contain', 'Testitaski');
        cy.get('.desc').should('contain', 'Testitaskin kuvaus');
        cy.get('.badge.prio-medium').should('contain', 'Medium');
        cy.get('.badge').should('contain', 'To do');
      });

    // Verify empty state is hidden
    cy.get('#empty-state').should('not.be.visible');

    // Verify task is persisted in localStorage
    cy.window().then((win) => {
      const tasks = JSON.parse(win.localStorage.getItem('todo_tasks_v1'));
      expect(tasks).to.have.length(1);
      expect(tasks[0].topic).to.equal('Testitaski');
      expect(tasks[0].description).to.equal('Testitaskin kuvaus');
      expect(tasks[0].priority).to.equal('medium'); // default value
      expect(tasks[0].status).to.equal('todo'); // default value
      expect(tasks[0].completed).to.be.false;
    });
  });

  it('deletes a task and verifies it is removed', () => {
    // First, create a task
    cy.get('#topic').type('Poistettava taski');
    cy.get('#description').type('Tämä poistetaan');
    cy.get('#save-btn').click();

    // Verify task was created
    cy.get('#task-list .task').should('have.length', 1);
    cy.get('#task-list .task .title').should('contain', 'Poistettava taski');

    // Delete the task
    cy.on('window:confirm', () => true);
    cy.get('#task-list .task')
      .first()
      .within(() => {
        cy.get('button[data-action="delete"]').click();
      });

    // Verify task is removed from the list
    cy.get('#task-list .task').should('have.length', 0);

    // Verify empty state is displayed
    cy.get('#empty-state').should('be.visible');

    // Verify task is removed from localStorage
    cy.window().then((win) => {
      const tasks = JSON.parse(win.localStorage.getItem('todo_tasks_v1'));
      expect(tasks).to.have.length(0);
    });
  });

  it('deletes one task from a tasklist with two and verifies it is removed and the other one stays', () => {
    // First, create a task that stays
    cy.get('#topic').type('Jäävä taski');
    cy.get('#description').type('Tämä jää listalle');
    cy.get('#save-btn').click();

    // Verify task was created
    cy.get('#task-list .task').should('have.length', 1);
    cy.get('#task-list .task .title').should('contain', 'Jäävä taski');

    // Create a task to be deleted
    cy.get('#topic').type('Poistettava taski');
    cy.get('#description').type('Tämä poistetaan');
    cy.get('#save-btn').click();

    // Verify task was created
    cy.get('#task-list .task').should('have.length', 2);
    cy.get('#task-list .task .title').should('contain', 'Poistettava taski');

    // Delete the task
    cy.on('window:confirm', () => true);
    cy.get('#task-list .task')
      .first()
      .within(() => {
        cy.get('button[data-action="delete"]').click();
      });

    // Verify task is removed from the list
    cy.get('#task-list .task').should('have.length', 1);
    cy.get('#task-list .task .title').should('contain', 'Jäävä taski');

    // Verify empty state is hidden
    cy.get('#empty-state').should('not.be.visible');

    // Verify task is removed from localStorage
    cy.window().then((win) => {
      const tasks = JSON.parse(win.localStorage.getItem('todo_tasks_v1'));
      expect(tasks).to.have.length(1);
      expect(tasks[0].topic).to.equal('Jäävä taski');
    });
  });

  it('cancels deletion and verifies it is still in the list', () => {
    // First, create a task
    cy.get('#topic').type('Testitaski');
    cy.get('#description').type('Tämän poisto peruutetaan');
    cy.get('#save-btn').click();

    // Verify task was created
    cy.get('#task-list .task').should('have.length', 1);
    cy.get('#task-list .task .title').should('contain', 'Testitaski');

    // Cancel the deletion
    cy.on('window:confirm', () => false);
    cy.get('#task-list .task')
      .first()
      .within(() => {
        cy.get('button[data-action="delete"]').click();
      });

    // Verify task is still in the list
    cy.get('#task-list .task').should('have.length', 1);

    // Verify empty state is hidden
    cy.get('#empty-state').should('not.be.visible');

    // Verify task is still in localStorage
    cy.window().then((win) => {
      const tasks = JSON.parse(win.localStorage.getItem('todo_tasks_v1'));
      expect(tasks).to.have.length(1);
    });
  });

  it('creates an invalid task and verifies that it didnt go through', () => {
    // First, create a task with no title
    cy.get('#description').type('Tämä ei saisi mennä läpi');
    cy.get('#save-btn').click();

    // Verify task was not created
    cy.get('#task-list .task').should('have.length', 0);
  });

  it('edits a task and verifies that the task has been changed', () => {
    // First, create a task
    cy.get('#topic').type('Muokattava taski');
    cy.get('#description').type('Tämä muokataan');
    cy.get('#save-btn').click();

    // Verify task was created
    cy.get('#task-list .task').should('have.length', 1);
    cy.get('#task-list .task .title').should('contain', 'Muokattava taski');

    // Edit the task
    cy.get('#task-list .task')
      .first()
      .within(() => {
        cy.get('button[data-action="edit"]').click();
      });
    cy.get('#topic').clear().type('Muokattu taski');
    cy.get('#priority').select('high');
    cy.get('#status').select('in-progress');
    cy.get('#description').clear().type('Tämä on muokattu');
    cy.get('#save-btn').click();

    // Verify task is changed
    cy.get('#task-list .task .title').should('contain', 'Muokattu taski');

    // Verify task is changed in localStorage
    cy.window().then((win) => {
      const tasks = JSON.parse(win.localStorage.getItem('todo_tasks_v1'));
      expect(tasks).to.have.length(1);
      expect(tasks[0].topic).to.equal('Muokattu taski');
      expect(tasks[0].description).to.equal('Tämä on muokattu');
      expect(tasks[0].priority).to.equal('high');
      expect(tasks[0].status).to.equal('in-progress');
      expect(tasks[0].completed).to.be.false;
    });
  });

  it('completes a task and reopens the task', () => {
    // First, create a task
    cy.get('#topic').type('Testitaski');
    cy.get('#description').type('Testataan');
    cy.get('#save-btn').click();

    // Verify task was created
    cy.get('#task-list .task').should('have.length', 1);
    cy.get('#task-list .task .title').should('contain', 'Testitaski');

    // Complete the task
    cy.get('#task-list .task')
      .first()
      .within(() => {
        cy.get('button[data-action="complete"]').click();
      });

    // Verify task is completed
    cy.get('#task-list .task .badge').should('contain', 'Done');

    // Verify task was updated to done in localStorage
    cy.window().then((win) => {
      const tasks = JSON.parse(win.localStorage.getItem('todo_tasks_v1'));
      expect(tasks).to.have.length(1);
      expect(tasks[0].status).to.equal('done');
    });

    // Reopen the task
    cy.get('#task-list .task')
      .first()
      .within(() => {
        cy.get('button[data-action="complete"]').click();
      });

    // Verify task is reopened
    cy.get('#task-list .task .badge').should('contain', 'To do');

    // Verify task was updated to todo in localStorage
    cy.window().then((win) => {
      const tasks = JSON.parse(win.localStorage.getItem('todo_tasks_v1'));
      expect(tasks).to.have.length(1);
      expect(tasks[0].status).to.equal('todo');
    });
  });

  it('Verifies that all of the filters work', () => {
    // Create a high priority task
    cy.get('#topic').type('Tärkeä taski');
    cy.get('#priority').select('high');
    cy.get('#save-btn').click();

    // Create a medium priority task
    cy.get('#topic').type('Suht tärkeä taski');
    cy.get('#priority').select('medium');
    cy.get('#save-btn').click();

    // Create a low priority task
    cy.get('#topic').type('Ei tärkeä taski');
    cy.get('#priority').select('low');
    cy.get('#save-btn').click();

    // Verify that the tasks were created
    cy.get('#task-list .task').should('have.length', 3);
    cy.get('#task-list .task .title').should('contain', 'Tärkeä taski');
    cy.get('#task-list .task .title').should('contain', 'Suht tärkeä taski');
    cy.get('#task-list .task .title').should('contain', 'Ei tärkeä taski');

    // Filter to low priority and verify that only the low priority task is shown
    cy.get('#low-btn').click();
    cy.get('#task-list .task').should('have.length', 1);
    cy.get('#task-list .task .title').should('contain', 'Ei tärkeä taski');

    // Filter to medium priority and verify the medium priority task is shown
    cy.get('#medium-btn').click();
    cy.get('#task-list .task').should('have.length', 1);
    cy.get('#task-list .task .title').should('contain', 'Suht tärkeä taski');

    // Filter to high priority and verify the high priority task is shown
    cy.get('#high-btn').click();
    cy.get('#task-list .task').should('have.length', 1);
    cy.get('#task-list .task .title').should('contain', 'Tärkeä taski');

    // Verity that filtering didnt change the tasks in localStorage
    cy.window().then((win) => {
      const tasks = JSON.parse(win.localStorage.getItem('todo_tasks_v1'));
      expect(tasks).to.have.length(3);
    });
  });

  it('verifies that by clicking the filter again, it shows all', () => {
    // Create a high priority task
    cy.get('#topic').type('Tärkeä taski');
    cy.get('#priority').select('high');
    cy.get('#save-btn').click();

    // Create a medium priority task
    cy.get('#topic').type('Suht tärkeä taski');
    cy.get('#priority').select('medium');
    cy.get('#save-btn').click();

    // Create a low priority task
    cy.get('#topic').type('Ei tärkeä taski');
    cy.get('#priority').select('low');
    cy.get('#save-btn').click();

    // Verify that the tasks were created
    cy.get('#task-list .task').should('have.length', 3);
    cy.get('#task-list .task .title').should('contain', 'Tärkeä taski');
    cy.get('#task-list .task .title').should('contain', 'Suht tärkeä taski');
    cy.get('#task-list .task .title').should('contain', 'Ei tärkeä taski');

    // Filter to low priority and verify that only the low priority task is shown
    cy.get('#low-btn').click();
    cy.get('#task-list .task').should('have.length', 1);
    cy.get('#task-list .task .title').should('contain', 'Ei tärkeä taski');

    // Click the low priority filter again to clear it and show all tasks
    cy.get('#low-btn').click();
    cy.get('#task-list .task').should('have.length', 3);

    // Verity that filtering didnt change the tasks in localStorage
    cy.window().then((win) => {
      const tasks = JSON.parse(win.localStorage.getItem('todo_tasks_v1'));
      expect(tasks).to.have.length(3);
    });
  });
});
