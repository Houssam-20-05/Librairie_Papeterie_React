// Message d'erreur ou de confirmation.
export default function Message({ type = 'erreur', children }) {
  if (!children) return null

  return <div className={`message message--${type}`}>{children}</div>
}
