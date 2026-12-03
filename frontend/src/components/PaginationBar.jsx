function PaginationBar({ pagination, onPageChange }) {
  if (!pagination || pagination.pages <= 1) return null

  return (
    <div className="pagination-bar">
      <button
        type="button"
        className="small-button"
        disabled={pagination.page <= 1}
        onClick={() => onPageChange(pagination.page - 1)}
      >
        Précédent
      </button>
      <span>Page {pagination.page} / {pagination.pages}</span>
      <button
        type="button"
        className="small-button"
        disabled={pagination.page >= pagination.pages}
        onClick={() => onPageChange(pagination.page + 1)}
      >
        Suivant
      </button>
    </div>
  )
}

export default PaginationBar
