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

// メモ1件分のデータ構造（型）を定義
type Note = {
  userId: string
  noteId: string
  content: string
  createdAt: string
  updatedAt: string
}

// NoteAppコンポーネントに渡すプロパティの型を定義
type NoteAppProps = {
  user: AuthUser
  signOut?: () => void
}

// アプリケーションのメイン画面を定義
function NoteApp({ user, signOut }: NoteAppProps) {
  const client = useMemo(() => generateClient(), [])
  const [content, setContent] = useState('')
  const [notes, setNotes] = useState<Note[]>([])
  const [editingId, setEditingId] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // メモ一覧取得
  const refreshNotes = async () => {
    const result = await client.graphql({
      query: listNotes,
    }) as { data: { listNotes: Note[] } }

    setNotes(result.data.listNotes)
  }

  // 初回表示時にメモを取得
  useEffect(() => {
    const loadNotes = async () => {
      try {
        setLoading(true)
        setError('')
        await refreshNotes()
      } catch (err) {
        console.error(err)
        setError('メモの取得に失敗しました。')
      } finally {
        setLoading(false)
      }
    }

    void loadNotes()
  }, [])

  // メモの登録・更新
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
      setError('メモの保存に失敗しました。')
    } finally {
      setLoading(false)
    }
  }

  // 入力欄のクリア
  const handleClear = () => {
    setContent('')
    setEditingId(null)
  }

  // メモの編集
  const handleEdit = (note: Note) => {
    setContent(note.content)
    setEditingId(note.noteId)
  }

  // メモの削除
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
      setError('メモの削除に失敗しました。')
    } finally {
      setLoading(false)
    }
  }

  // アプリ画面の表示内容を定義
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

// Cognito認証を管理し、認証済みユーザーにメモ帳アプリの画面を表示するコンポーネント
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