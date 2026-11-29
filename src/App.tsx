import { useEffect, useMemo, useState } from 'react'
import { Authenticator } from '@aws-amplify/ui-react'
import { generateClient } from 'aws-amplify/api'
import type { AuthUser } from 'aws-amplify/auth'
import {
  listNotes,
  createNote,
  updateNote,
  deleteNote,
} from './graphql/operations'
import './App.css'

// Define the Note type
type Note = {
  userId: string
  noteId: string
  content: string
  createdAt: string
  updatedAt: string
}

// Define NoteApp props
type NoteAppProps = {
  user: AuthUser
  signOut?: () => void
}

// Define the main application view
function NoteApp({ user, signOut }: NoteAppProps) {
  const client = useMemo(() => generateClient(), [])
  const [content, setContent] = useState('')
  const [notes, setNotes] = useState<Note[]>([])
  const [editingId, setEditingId] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Fetch notes
  const refreshNotes = async () => {
    const result = await client.graphql({
      query: listNotes,
    }) as { data: { listNotes: Note[] } }

    setNotes(result.data.listNotes)
  }

  // Fetch notes on mount
  useEffect(() => {
    const loadNotes = async () => {
      try {
        setLoading(true)
        setError('')
        await refreshNotes()
      } catch (err) {
        console.error(err)
        setError('Failed to fetch notes.')
      } finally {
        setLoading(false)
      }
    }

    void loadNotes()
  }, [])

  // Create or update a note
  const handleSave = async () => {
    const trimmedContent = content.trim()
    if (!trimmedContent || loading) return

    try {
      setLoading(true)
      setError('')

      if (editingId) {
        await client.graphql({
          query: updateNote,
          variables: {
            noteId: editingId,
            content: trimmedContent,
          },
        })
      } else {
        await client.graphql({
          query: createNote,
          variables: {
            content: trimmedContent,
          },
        })
      }

      setContent('')
      setEditingId(null)
      await refreshNotes()
    } catch (err) {
      console.error(err)
      setError('Failed to save note.')
    } finally {
      setLoading(false)
    }
  }

  // Clear input fields
  const handleClear = () => {
    setContent('')
    setEditingId(null)
  }

  // Edit a note
  const handleEdit = (note: Note) => {
    setContent(note.content)
    setEditingId(note.noteId)
  }

  // Delete a note
  const handleDelete = async (noteId: string) => {
    if (loading) return

    try {
      setLoading(true)
      setError('')

      await client.graphql({
        query: deleteNote,
        variables: {
          noteId,
        },
      })

      if (editingId === noteId) {
        handleClear()
      }

      await refreshNotes()
    } catch (err) {
      console.error(err)
      setError('Failed to delete note.')
    } finally {
      setLoading(false)
    }
  }

  // Define the app layout
  return (
    <div className="app">
      <div className="account-bar">
        <span>{user.signInDetails?.loginId}</span>
        <button onClick={() => signOut?.()}>Sign out</button>
      </div>

      <h1>Simple Note App</h1>

      <p className="description">
        Create, save, and edit your notes in this minimal note-taking app
      </p>

      <div className="actions">
        <button onClick={handleSave} disabled={loading}>
          Save
        </button>
        <button onClick={handleClear} disabled={loading}>
          Clear
        </button>
      </div>

      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="What's on your mind?"
      />

      {loading && <p>Loading...</p>}
      {error && <p className="error">{error}</p>}

      <h2>Saved notes</h2>

      <div className="notes-list">
        {notes.map((note) => (
          <div className="note-item" key={note.noteId}>
            <p>{note.content}</p>

            <div className="note-actions">
              <button
                onClick={() => handleEdit(note)}
                disabled={loading}
              >
                Edit
              </button>

              <button
                onClick={() => handleDelete(note.noteId)}
                disabled={loading}
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// Component that handles Cognito authentication and displays the note app to authenticated users
function App() {
  return (
    <Authenticator>
      {({ signOut, user }) => {
        if (!user) {
          return <div>Loading...</div>
        }

        return <NoteApp signOut={signOut} user={user} />
      }}
    </Authenticator>
  )
}

export default App