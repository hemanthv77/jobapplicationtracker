import { useState } from 'react';
import { db } from './config/firebase';
import { collection, addDoc, getDocs, deleteDoc, doc } from 'firebase/firestore';

function FirebaseTest() {
  const [status, setStatus] = useState('');
  const [jobs, setJobs] = useState([]);

  const testWrite = async () => {
    try {
      setStatus('Writing to Firebase...');
      const docRef = await addDoc(collection(db, 'jobs'), {
        company: 'Test Company',
        position: 'Test Position',
        status: 'Applied',
        dateApplied: new Date().toISOString(),
        timestamp: new Date()
      });
      setStatus(`✅ Successfully wrote document with ID: ${docRef.id}`);
    } catch (error) {
      setStatus(`❌ Error: ${error.message}`);
    }
  };

  const testRead = async () => {
    try {
      setStatus('Reading from Firebase...');
      const querySnapshot = await getDocs(collection(db, 'jobs'));
      const jobsList = [];
      querySnapshot.forEach((doc) => {
        jobsList.push({ id: doc.id, ...doc.data() });
      });
      setJobs(jobsList);
      setStatus(`✅ Successfully read ${jobsList.length} documents`);
    } catch (error) {
      setStatus(`❌ Error: ${error.message}`);
    }
  };

  const clearAll = async () => {
    try {
      setStatus('Deleting all documents...');
      const querySnapshot = await getDocs(collection(db, 'jobs'));
      const deletePromises = [];
      querySnapshot.forEach((document) => {
        deletePromises.push(deleteDoc(doc(db, 'jobs', document.id)));
      });
      await Promise.all(deletePromises);
      setJobs([]);
      setStatus(`✅ Deleted ${deletePromises.length} documents`);
    } catch (error) {
      setStatus(`❌ Error: ${error.message}`);
    }
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial' }}>
      <h2>🔥 Firebase Connection Test</h2>
      
      <div style={{ marginBottom: '20px' }}>
        <button onClick={testWrite} style={buttonStyle}>
          Test Write (Add Job)
        </button>
        <button onClick={testRead} style={buttonStyle}>
          Test Read (Get Jobs)
        </button>
        <button onClick={clearAll} style={{ ...buttonStyle, background: '#dc3545' }}>
          Clear All Data
        </button>
      </div>

      {status && (
        <div style={{ 
          padding: '10px', 
          background: status.includes('❌') ? '#ffebee' : '#e8f5e9',
          border: `1px solid ${status.includes('❌') ? '#f44336' : '#4caf50'}`,
          borderRadius: '4px',
          marginBottom: '20px'
        }}>
          {status}
        </div>
      )}

      {jobs.length > 0 && (
        <div>
          <h3>Jobs in Database ({jobs.length}):</h3>
          {jobs.map((job) => (
            <div key={job.id} style={{
              padding: '10px',
              border: '1px solid #ddd',
              borderRadius: '4px',
              marginBottom: '10px',
              background: '#f9f9f9'
            }}>
              <strong>{job.company}</strong> - {job.position}
              <br />
              <small>Status: {job.status} | ID: {job.id}</small>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const buttonStyle = {
  padding: '10px 20px',
  margin: '5px',
  background: '#007bff',
  color: 'white',
  border: 'none',
  borderRadius: '4px',
  cursor: 'pointer',
  fontSize: '14px'
};

export default FirebaseTest;
