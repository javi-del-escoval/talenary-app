import { useInstallPWA } from "./hooks/useInstallPWA";
import Button from 'react-bootstrap/Button';
import './index.css'
import './App.css'
import Reader from './pages/Reader'

function App() {

  const { canInstall, install } = useInstallPWA();

  return (
    <>
      {/* Install PWA Button */}
      {canInstall && (<Button variant="primary" fixed="bottom" sticky="bottom" onClick={install}>Install App</Button>)}
      <Reader />
    </>
  )
}

export default App
