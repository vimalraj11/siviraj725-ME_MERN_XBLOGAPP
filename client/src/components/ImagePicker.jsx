import { useState } from 'react'
import { isUploadConfigured, uploadImage } from '../services/upload.js'

/** Uploads the chosen file straight away and reports the hosted URL. */
export default function ImagePicker({ label, name, value, onChange, onUploading, round }) {
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const onFile = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setError('')
    setLoading(true)
    onUploading?.(true)
    uploadImage(file)
      .then((url) => onChange(url))
      .catch((err) => setError(err.message))
      .finally(() => {
        setLoading(false)
        onUploading?.(false)
      })
  }

  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      <div className="image-picker">
        {value && <img src={value} alt="Preview" className={round ? 'preview round' : 'preview'} />}
        <input
          id={name}
          name={name}
          type="file"
          accept="image/*"
          onChange={onFile}
          disabled={!isUploadConfigured || loading}
        />
        {value && (
          <button type="button" className="btn btn-outline btn-sm" onClick={() => onChange('')}>
            Remove
          </button>
        )}
      </div>
      {!isUploadConfigured && <p className="muted">Image upload is not configured yet.</p>}
      {loading && <p className="muted">Uploading image...</p>}
      {error && <p className="field-error">{error}</p>}
    </div>
  )
}
