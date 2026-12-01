import { Link, useParams } from 'react-router-dom'
import PageHeader from '../components/PageHeader'
import QueryMessage from '../components/QueryMessage'
import { useTool } from '../features/tools/useTools'

function ToolDetailsPage() {
  const { toolId } = useParams()
  const tool = useTool(toolId)

  return (
    <>
      <PageHeader title="Détail du matériel" description="Informations sur cet équipement." />
      <section className="panel">
        <QueryMessage loading={tool.isLoading} error={tool.error}>
          {tool.data && <div className="tool-detail">
            <p className="tool-reference">{tool.data.reference}</p>
            <h2>{tool.data.nom}</h2>
            <p>{tool.data.description || 'Aucune description disponible.'}</p>
            <span className={tool.data.disponible ? 'badge green' : 'badge gray'}>
              {tool.data.disponible ? 'Disponible' : 'Indisponible'}
            </span>
            <Link className="primary-button detail-link" to="/catalog">Retour au catalogue pour réserver</Link>
          </div>}
        </QueryMessage>
      </section>
    </>
  )
}

export default ToolDetailsPage
