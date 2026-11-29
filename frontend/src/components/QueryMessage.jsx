import { getErrorMessage } from '../services/api'

function QueryMessage({ error, loading, empty, children }) {
  if (loading) return <p className="notice">Chargement…</p>
  if (error) return <p className="notice error-notice">{getErrorMessage(error)}</p>
  if (empty) return <p className="notice">{empty}</p>
  return children
}

export default QueryMessage
