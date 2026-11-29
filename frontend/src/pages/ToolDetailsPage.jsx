import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'
import PageHeader from '../components/PageHeader'
import QueryMessage from '../components/QueryMessage'
import api from '../services/api'

function ToolDetailsPage() {
  const { toolId } = useParams()
  const tool = useQuery({
    queryKey: ['tool', toolId],
    queryFn: async () => (await api.get(`/materiels/${toolId}`)).data.materiel,
  })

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
