import React, { useEffect, useState } from 'react';
import api from '../lib/api';
import { useNavigate } from 'react-router-dom';

export default function Dashboard(){
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(()=> {
    fetchTasks();
  },[]);

  async function fetchTasks(){
    setLoading(true);
    try {
      const res = await api.get('/tasks');
      setTasks(res.data);
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem('token');
        navigate('/login');
      } else {
        alert('Failed to load tasks');
      }
    } finally { setLoading(false); }
  }

  async function createTask(e){
    e.preventDefault();
    if (!title) return alert('Title required');
    try {
      const res = await api.post('/tasks', { title });
      setTasks(prev => [res.data, ...prev]);
      setTitle('');
    } catch (err) {
      alert('Create failed');
    }
  }

  function logout(){
    localStorage.removeItem('token');
    navigate('/login');
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">Dashboard</h2>
        <button onClick={logout} className="text-red-600">Logout</button>
      </div>

      <form onSubmit={createTask} className="mb-4 flex gap-2">
        <input value={title} onChange={e=>setTitle(e.target.value)} placeholder="New task title" className="flex-1 p-2 border rounded" />
        <button className="px-4 bg-green-600 text-white rounded">Add</button>
      </form>

      <div className="space-y-3">
        {tasks.length === 0 ? <div className="text-gray-500">No tasks yet.</div> :
          tasks.map(t => (
            <div key={t._id} className="bg-white p-3 rounded shadow flex justify-between">
              <div>
                <div className="font-semibold">{t.title}</div>
                <div className="text-sm text-gray-600">{t.description}</div>
              </div>
              <div className="text-sm text-gray-500">{new Date(t.createdAt).toLocaleString()}</div>
            </div>
          ))
        }
      </div>
    </div>
  );
}
