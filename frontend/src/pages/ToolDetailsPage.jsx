import { Link, useParams } from 'react-router-dom'
import PageHeader from '../components/PageHeader'
import QueryMessage from '../components/QueryMessage'
import { useTool } from '../features/tools/useTools'
import { useStore } from '../features/stores/useStores'

function ToolDetailsPage() {
  const { toolId } = useParams()
  const tool = useTool(toolId)
  const store = useStore(tool.data?.magasin)

  return (
    <>
      <PageHeader title="Détail du matériel" description="Informations sur cet équipement." />
      <section className="panel">
        <QueryMessage loading={tool.isLoading} error={tool.error}>
          {tool.data && <div className="tool-detail">
            <p className="tool-reference">
              {tool.data.reference}{store.data?.nom ? ` · ${store.data.nom}` : ''}
            </p>
            <h2>{tool.data.nom}</h2>
            <p>{tool.data.description || 'Aucune description disponible.'}</p>
            <div>
              <span className={tool.data.disponible ? 'badge green' : 'badge gray'}>
                {tool.data.disponible ? 'Disponible' : 'Indisponible'}
              </span>
            </div>
            <Link
              className="primary-button detail-link"
              to={tool.data.magasin ? `/catalog?magasin=${tool.data.magasin}` : '/catalog'}
            >
              Retour au catalogue pour réserver
            </Link>
          </div>}
        </QueryMessage>
      </section>
    </>
  )
}

export default ToolDetailsPage
