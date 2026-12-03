import React, { useEffect, useState } from 'react';

export default function SlideshowCastButton({ slideId, onIssue }) {
  const [connection, setConnection] = useState(null);
  const [starting, setStarting] = useState(false);

  useEffect(() => {
    if (!connection) return;
    const clearConnection = () => setConnection(null);
    connection.addEventListener('close', clearConnection);
    connection.addEventListener('terminate', clearConnection);
    return () => {
      connection.removeEventListener('close', clearConnection);
      connection.removeEventListener('terminate', clearConnection);
    };
  }, [connection]);

  async function toggleCast() {
    onIssue('');
    if (connection) {
      connection.terminate();
      setConnection(null);
      return;
    }

    const url = new URL('/slideshow', window.location.href);
    url.searchParams.set('display', 'tv');
    url.searchParams.set('slide', slideId);

    setStarting(true);
    try {
      const presentation = await new window.PresentationRequest(url.href).start();
      if (presentation.state === 'connected' || presentation.state === 'connecting') {
        setConnection(presentation);
      }
    } catch (error) {
      if (error.name === 'NotFoundError') {
        onIssue('Chrome couldn’t find a TV. Check that it’s on the same Wi-Fi as this computer.');
      } else if (error.name !== 'NotAllowedError' && error.name !== 'AbortError') {
        onIssue('Casting couldn’t start here. You can also cast from Chrome’s toolbar.');
      }
    } finally {
      setStarting(false);
    }
  }

  return (
    <button
      type="button"
      onClick={toggleCast}
      disabled={!slideId || starting}
      aria-busy={starting}
      aria-label={connection ? 'Stop casting' : 'Cast to TV'}
    >
      {connection ? 'Stop' : 'Cast'}
    </button>
  );
}
