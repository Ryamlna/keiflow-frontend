import { useState, useEffect } from 'react';

export default function TipsHemat() {
  const [tips, setTips] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isError, setIsError] = useState(false);
  const ambilDataAPI = async () => {
    setIsLoading(true); 
    setIsError(false); 
    
    try {
      const response = await fetch('htps://jsonplaceholder.typicode.com/posts?_limit=3');
      
      if (!response.ok) {
        throw new Error('Gagal mengambil data dari server');
      }
      
      const data = await response.json();
      setTips(data); 
    } catch (error) {
      setIsError(true); 
    } finally {
      setIsLoading(false); 
    }
  };

  useEffect(() => {
    ambilDataAPI();
  }, []);

  if (isLoading) {
    return (
      <div style={{ padding: '15px', border: '1px solid gray', marginTop: '20px', borderRadius: '5px' }}>
        <em>Memuat tips hemat hari ini dari server...</em>
      </div>
    );
  }

  if (isError) {
    return (
      <div style={{ padding: '15px', border: '1px solid red', marginTop: '20px', borderRadius: '5px', backgroundColor: '#ffe6e6' }}>
        <p style={{ color: 'red', margin: '0 0 10px 0' }}>Maaf, gagal mengambil data tips hemat.</p>
        <button onClick={ambilDataAPI} style={{ cursor: 'pointer' }}>Coba Lagi</button>
      </div>
    );
  }

  return (
    <div style={{ padding: '15px', border: '1px solid gray', marginTop: '20px', borderRadius: '5px' }}>
      <h3 style={{ marginTop: 0 }}>Tips Hemat Keuangan Hari Ini:</h3>
      <ul style={{ paddingLeft: '20px', margin: 0 }}>
        {tips.map((item) => (
          <li key={item.id} style={{ marginBottom: '10px' }}>
            <strong>{item.title}</strong>
            <p style={{ margin: 0, color: 'gray', fontSize: '14px' }}>{item.body}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}