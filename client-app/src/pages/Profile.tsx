import React, { useEffect, useState } from 'react';
import api from '../api';

interface UserProfile {
  username: string;
  email: string;
  fullName: string;
}

const Profile: React.FC = () => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await api.get('/auth/profile');
        setProfile(response.data);
      } catch (err) {
        console.error('Failed to fetch profile', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  if (loading) return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading profile...</div>;

  if (!profile) return <div style={{ padding: '2rem', textAlign: 'center' }}>Please login to view your profile.</div>;

  return (
    <div style={{ display: 'flex', justifyContent: 'center', marginTop: '3rem' }}>
      <div style={{ 
        width: '500px', 
        padding: '2rem', 
        border: '1px solid #e5e7eb', 
        borderRadius: '8px',
        backgroundColor: 'white',
        boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)'
      }}>
        <h2 style={{ textAlign: 'center', marginBottom: '2rem', color: '#1e3a8a' }}>User Profile</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div style={infoRow}>
            <strong>Username:</strong> <span>{profile.username}</span>
          </div>
          <div style={infoRow}>
            <strong>Full Name:</strong> <span>{profile.fullName}</span>
          </div>
          <div style={infoRow}>
            <strong>Email:</strong> <span>{profile.email}</span>
          </div>
          <div style={infoRow}>
            <strong>Account Status:</strong> <span style={{ color: 'green' }}>Active</span>
          </div>
        </div>
      </div>
    </div>
  );
};

const infoRow = {
  display: 'flex',
  justifyContent: 'space-between',
  paddingBottom: '0.5rem',
  borderBottom: '1px solid #f3f4f6'
};

export default Profile;
