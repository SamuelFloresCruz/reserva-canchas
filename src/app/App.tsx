import { useEffect, useState } from 'react';
import Dashboard from './components/Dashboard';

export default function App() {
  const [showLoader, setShowLoader] = useState(true);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setShowLoader(false);
    }, 5000);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, []);

  if (showLoader) {
    return (
      <div className="honeycomb-screen">
        <div className="honeycomb" aria-label="Cargando" role="status">
          <div></div>
          <div></div>
          <div></div>
          <div></div>
          <div></div>
          <div></div>
          <div></div>
        </div>
      </div>
    );
  }

  return (
    <div className="size-full">
      <Dashboard />
    </div>
  );
}