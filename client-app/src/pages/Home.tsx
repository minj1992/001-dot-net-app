import React from 'react';

const Home: React.FC = () => {
  const userJson = localStorage.getItem('user');
  const user = userJson ? JSON.parse(userJson) : null;

  return (
    <div style={{ padding: '2rem', textAlign: 'center' }}>
      <h1 style={{ color: '#1e3a8a', fontSize: '2.5rem', marginBottom: '1rem' }}>
        Welcome to the Enterprise Portal
      </h1>
      <p style={{ fontSize: '1.2rem', color: '#4b5563', marginBottom: '2rem' }}>
        A secure platform for enterprise resource management and monitoring.
      </p>
      
      {user ? (
        <div style={{ 
          backgroundColor: '#f3f4f6', 
          padding: '2rem', 
          borderRadius: '8px', 
          display: 'inline-block',
          border: '1px solid #e5e7eb'
        }}>
          <h2 style={{ color: '#111827' }}>Hello, {user.fullName}!</h2>
          <p>You are successfully logged into the system.</p>
        </div>
      ) : (
        <div style={{ color: '#6b7280' }}>
          Please login to access your workspace.
        </div>
      )}

      <div style={{ marginTop: '3rem', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '2rem' }}>
        <div style={cardStyle}>
          <h3>APM Monitoring</h3>
          <p>Real-time application performance metrics and distributed tracing.</p>
        </div>
        <div style={cardStyle}>
          <h3>Log Management</h3>
          <p>Centralized logging for better observability and troubleshooting.</p>
        </div>
        <div style={cardStyle}>
          <h3>RUM Analytics</h3>
          <p>Real User Monitoring to understand user experience and frontend health.</p>
        </div>
      </div>
    </div>
  );
};

const cardStyle = {
  padding: '1.5rem',
  border: '1px solid #e5e7eb',
  borderRadius: '8px',
  backgroundColor: 'white',
  boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
};

export default Home;
