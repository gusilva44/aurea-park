import { AppLayout } from '../components/AppLayout'
import { Modal } from '../components/ui'
import { useAppState } from '../hooks/useAppState'
import { PageRouter } from './PageRouter'

export default function App() {
  const app = useAppState()

  return (
    <>
      <AppLayout
        mode={app.mode}
        page={app.page}
        onNavigate={app.navigate}
        onModeChange={(mode) => mode === 'client' && !app.user ? app.navigate('account') : app.changeMode(mode)}
      >
        <PageRouter {...app} />
      </AppLayout>

      {app.modal && <Modal {...app.modal} close={() => app.setModal(null)} />}
      {app.toast && <div className="toast">{app.toast}</div>}
    </>
  )
}
