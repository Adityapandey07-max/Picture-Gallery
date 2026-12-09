
import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [photos, setPhotos] = useState(() => {
    const savedPhotos = localStorage.getItem('pictures_v3')
    return savedPhotos ? JSON.parse(savedPhotos) : null
  })

  const [title, setTitle] = useState('')
  const [url, setUrl] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [isModalActive, setIsModalActive] = useState(false)
  const [message, setMessage] = useState('')

  async function getPhotos() {
    const res = await fetch('https://jsonplaceholder.typicode.com/photos')
    const data = await res.json()
    const newPhotos = data.slice(0, 6)

    for (let i = 0; i < newPhotos.length; i++) {
      newPhotos[i].title = 'Photo ' + (i + 1)
    }

    setPhotos(newPhotos)
  }

  useEffect(() => {
    if (photos === null) {
      getPhotos().catch(() => {
        setPhotos([])
        setMessage('Unable to load pictures')
      })
    }
  }, [photos])

  useEffect(() => {
    if (photos !== null) {
      localStorage.setItem('pictures_v3', JSON.stringify(photos))
    }
  }, [photos])

  function addPhoto(e) {
    e.preventDefault()

    if (title.trim() === '' || url.trim() === '') {
      setMessage('Enter all fields')
      return
    }

    if (editingId !== null) {
      const updatedPhotos = photos.map(photo =>
        photo.id === editingId
          ? { ...photo, title: title, url: url, thumbnailUrl: url }
          : photo
      )

      setPhotos(updatedPhotos)
      setEditingId(null)
      setMessage('Picture updated')
    } else {
      const newPhoto = {
        id: Date.now(),
        title: title,
        url: url,
        thumbnailUrl: url
      }

      setPhotos([...photos, newPhoto])
      setMessage('Picture added')
    }

    setTitle('')
    setUrl('')
    setIsModalActive(false)
  }

  function editPhoto(photo) {
    setTitle(photo.title)
    setUrl(photo.url || photo.thumbnailUrl)
    setEditingId(photo.id)
    setIsModalActive(true)
    setMessage('')
  }

  function deletePhoto(id) {
    const confirmDelete = window.confirm('Delete this picture?')

    if (confirmDelete) {
      const newPhotos = photos.filter(photo => photo.id !== id)
      setPhotos(newPhotos)
      setMessage('Picture deleted')
    }
  }

  function closeModal() {
    setIsModalActive(false)
    setEditingId(null)
    setTitle('')
    setUrl('')
  }

  return (
    <>
      <section id="center">
        <div className="app">

          <h1>Picture Gallery</h1>

          <button
            type="button"
            onClick={() => setisModelActive(true)}
            disabled={photos === null}
          >
            Add Picture
          </button>

          {isModalActive && (
            <form onSubmit={addPhoto}>
              <h2>{editingId !== null ? 'Edit Picture' : 'Add Picture'}</h2>

              <input
                type="text"
                placeholder="Enter title"
                value={title}
                onChange={e => setTitle(e.target.value)}
              />

              <input
                type="text"
                placeholder="Enter image URL"
                value={url}
                onChange={e => setUrl(e.target.value)}
              />

              <button type="submit">
                {editingId !== null ? 'Update' : 'Add'}
              </button>

              <button type="button" onClick={closeModal}>
                Cancel
              </button>
            </form>
          )}

          <p>{message}</p>

          <div className="gallery">

            {photos === null ? (
              <p>Loading pictures...</p>
            ) : photos.length === 0 ? (
              <p>No pictures found</p>
            ) : (
              photos.map(photo => (
                <div className="card" key={photo.id}>

                  <img
                    src={photo.url || photo.thumbnailUrl}
                    alt={photo.title}
                  />

                  <h3>{photo.title}</h3>

                  <button onClick={() => editPhoto(photo)}>
                    Edit
                  </button>

                  <button onClick={() => deletePhoto(photo.id)}>
                    Delete
                  </button>

                </div>
              ))
            )}

          </div>

        </div>
      </section>
    </>
  )
}

export default App

