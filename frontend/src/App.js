import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState('');

  useEffect(() => {
    axios.get('http://127.0.0.1:5000/tasks')
      .then(res => setTasks(res.data));
  }, []);

  const addTask = () => {
    if (!newTask) return;
    axios.post('http://127.0.0.1:5000/tasks', { title: newTask })
      .then(res => setTasks([...tasks, res.data]));
    setNewTask('');
  };

  const changeStatus = (id, status) => {
    axios.put(`http://127.0.0.1:5000/tasks/${id}`, { status })
      .then(res => setTasks(tasks.map(t => t.id === id ? res.data : t)));
  };

  const deleteTask = (id) => {
    axios.delete(`http://127.0.0.1:5000/tasks/${id}`)
      .then(() => setTasks(tasks.filter(t => t.id !== id)));
  };

  return (
    <div className="App">
      <h1>Task Board</h1>
      <input 
        value={newTask} 
        onChange={e => setNewTask(e.target.value)} 
        placeholder="New task"
      />
      <button onClick={addTask}>Add</button>

      <div className="task-list">
        {tasks.map(task => (
          <div key={task.id} className={`task-card ${task.status}`}>
            <span>{task.title}</span>
            <div className="task-buttons">
              <button onClick={() => changeStatus(task.id, 'green')}>🟢</button>
              <button onClick={() => changeStatus(task.id, 'yellow')}>🟡</button>
              <button onClick={() => changeStatus(task.id, 'red')}>🔴</button>
              <button onClick={() => deleteTask(task.id)}>❌</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
