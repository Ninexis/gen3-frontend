import { useState, useEffect } from 'react'
import { Plus, RefreshCw, Trash2, Edit2, Check, X, Cloud } from 'lucide-react'
import { api } from './api'
import type { Item } from './types'

function App() {
  const [items, setItems] = useState<Item[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [health, setHealth] = useState<any>(null)
  const [clickCount, setClickCount] = useState<number>(0)
  
  // Form state
  const [newItemName, setNewItemName] = useState('')
  const [newItemDescription, setNewItemDescription] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')
  const [editDescription, setEditDescription] = useState('')

  // Load items
  const loadItems = async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await api.getItems()
      setItems(data.items)
    } catch (err: any) {
      setError(err.message || 'Failed to load items')
    } finally {
      setLoading(false)
    }
  }

  // Check health
  const checkHealth = async () => {
    try {
      const data = await api.checkHealth()
      setHealth(data)
    } catch (err) {
      console.error('Health check failed:', err)
    }
  }

  useEffect(() => {
    loadItems()
    checkHealth()
    loadClick()
  }, [])

  const loadClick = async () => {
    try {
      const data = await api.getClick()
      setClickCount(data.count || 0)
    } catch (err) {
      console.error('Failed to load click count', err)
    }
  }

  // Create item
  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newItemName.trim()) return

    try {
      await api.createItem({
        name: newItemName,
        description: newItemDescription,
      })
      setNewItemName('')
      setNewItemDescription('')
      await loadItems()
    } catch (err: any) {
      setError(err.message || 'Failed to create item')
    }
  }

  // Start editing
  const startEdit = (item: Item) => {
    setEditingId(item.id)
    setEditName(item.name)
    setEditDescription(item.description || '')
  }

  // Save edit
  const saveEdit = async (id: string) => {
    try {
      await api.updateItem(id, {
        name: editName,
        description: editDescription,
      })
      setEditingId(null)
      await loadItems()
    } catch (err: any) {
      setError(err.message || 'Failed to update item')
    }
  }

  // Cancel edit
  const cancelEdit = () => {
    setEditingId(null)
    setEditName('')
    setEditDescription('')
  }

  // Delete item
  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this item?')) return

    try {
      await api.deleteItem(id)
      await loadItems()
    } catch (err: any) {
      setError(err.message || 'Failed to delete item')
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Gen-3 Platform
          </h1>
          <p className="text-gray-600">
            AWS Serverless Application with CloudFront, Lambda, and DynamoDB
          </p>
          {health && (
            <div className="mt-2 inline-flex items-center gap-2 px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
              {health.status} • {health.environment}
            </div>
          )}
        </div>

        {/* Cloud Clicker */}
        <div className="mb-6 bg-white rounded-lg shadow-md p-6 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-gray-900 mb-1">Cloud Clicker</h2>
            <p className="text-gray-600 text-sm mb-3">Click the cloud to collect clouds. Stored on DynamoDB.</p>
            <div className="flex items-center gap-4">
              <button
                onClick={async () => {
                  try {
                    const res = await api.incrementClick()
                    setClickCount(res.count || 0)
                  } catch (err) {
                    console.error(err)
                  }
                }}
                className="inline-flex items-center gap-3 px-5 py-3 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 transition-colors shadow-lg"
              >
                <Cloud size={24} />
                <span className="text-lg font-medium">Collect</span>
              </button>

              <div className="text-center">
                <div className="text-sm text-gray-500">Total Clouds</div>
                <div className="text-3xl font-bold text-indigo-700">{clickCount}</div>
              </div>

              <button
                onClick={async () => {
                  if (!confirm('Reset the cloud counter?')) return
                  try {
                    const res = await api.resetClick()
                    setClickCount(res.count || 0)
                  } catch (err) {
                    console.error(err)
                  }
                }}
                className="px-3 py-2 text-sm bg-gray-100 rounded hover:bg-gray-200"
              >
                Reset
              </button>
            </div>
          </div>
        </div>

        {/* Error message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
            {error}
          </div>
        )}

        {/* Create form */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Create New Item
          </h2>
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Name *
              </label>
              <input
                type="text"
                value={newItemName}
                onChange={(e) => setNewItemName(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter item name"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                value={newItemDescription}
                onChange={(e) => setNewItemDescription(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter item description"
                rows={3}
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-6 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus size={20} />
              Create Item
            </button>
          </form>
        </div>

        {/* Items list */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900">
              Items ({items.length})
            </h2>
            <button
              onClick={loadItems}
              className="inline-flex items-center gap-2 px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              disabled={loading}
            >
              <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
              Refresh
            </button>
          </div>

          {loading ? (
            <div className="text-center py-8 text-gray-500">
              <RefreshCw className="animate-spin mx-auto mb-2" size={32} />
              Loading items...
            </div>
          ) : items.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No items yet. Create your first item above!
            </div>
          ) : (
            <div className="space-y-3">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors"
                >
                  {editingId === item.id ? (
                    // Edit mode
                    <div className="space-y-3">
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                      <textarea
                        value={editDescription}
                        onChange={(e) => setEditDescription(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        rows={2}
                      />
                      <div className="flex gap-2">
                        <button
                          onClick={() => saveEdit(item.id)}
                          className="inline-flex items-center gap-1 px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700"
                        >
                          <Check size={16} />
                          Save
                        </button>
                        <button
                          onClick={cancelEdit}
                          className="inline-flex items-center gap-1 px-3 py-1 bg-gray-500 text-white text-sm rounded hover:bg-gray-600"
                        >
                          <X size={16} />
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    // View mode
                    <>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900 mb-1">
                            {item.name}
                          </h3>
                          {item.description && (
                            <p className="text-gray-600 text-sm mb-2">
                              {item.description}
                            </p>
                          )}
                          <p className="text-xs text-gray-400">
                            Created: {new Date(item.createdAt).toLocaleString()}
                          </p>
                        </div>
                        <div className="flex gap-2 ml-4">
                          <button
                            onClick={() => startEdit(item)}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Edit"
                          >
                            <Edit2 size={18} />
                          </button>
                          <button
                            onClick={() => handleDelete(item.id)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default App
