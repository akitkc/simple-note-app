export const listNotes = /* GraphQL */ `
  query ListNotes {
    listNotes {
      userId
      noteId
      content
      createdAt
      updatedAt
    }
  }
`

export const createNote = /* GraphQL */ `
  mutation CreateNote($content: String!) {
    createNote(content: $content) {
      userId
      noteId
      content
      createdAt
      updatedAt
    }
  }
`

export const updateNote = /* GraphQL */ `
  mutation UpdateNote($noteId: ID!, $content: String!) {
    updateNote(noteId: $noteId, content: $content) {
      userId
      noteId
      content
      createdAt
      updatedAt
    }
  }
`

export const deleteNote = /* GraphQL */ `
  mutation DeleteNote($noteId: ID!) {
    deleteNote(noteId: $noteId)
  }
`