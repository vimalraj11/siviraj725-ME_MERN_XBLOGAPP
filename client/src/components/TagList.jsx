export default function TagList({ tags = [], onSelect }) {
  if (!tags.length) return null
  return (
    <div className="tags">
      {tags.map((t) =>
        onSelect ? (
          <button key={t} type="button" className="tag" onClick={() => onSelect(t)}>
            #{t}
          </button>
        ) : (
          <span key={t} className="tag">
            #{t}
          </span>
        ),
      )}
    </div>
  )
}
