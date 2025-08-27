import React, { useState, useEffect } from "react";
import axios from "axios";
import "./App.css";

import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  verticalListSortingStrategy,
  useSortable
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

// Sortable Task component
function SortableTask({ task, changeStatus, deleteTask }) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`task-card ${task.status}`}
    >
      <span>{task.title}</span>
      <div className="task-buttons">
        <button onClick={() => changeStatus(task.id, "green")}>🟢</button>
        <button onClick={() => changeStatus(task.id, "yellow")}>🟡</button>
        <button onClick={() => changeStatus(task.id, "red")}>🔴</button>
        <button onClick={() => deleteTask(task.id)}>❌</button>
      </div>
    </div>
  );
}

function App() {
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState("");

  useEffect(() => {
    axios.get("http://127.0.0.1:5000/tasks").then((res) => setTasks(res.data));
  }, []);

  const addTask = () => {
    if (!newTask) return;
    // Optimistic add
    const tempTask = { id: Date.now(), title: newTask, status: "yellow" };
    setTasks((prev) => [...prev, tempTask]);
    setNewTask("");

    axios
      .post("http://127.0.0.1:5000/tasks", { title: newTask })
      .then((res) =>
        setTasks((prev) => [...prev.filter((t) => t.id !== tempTask.id), res.data])
      )
      .catch(() => {
        alert("Failed to add task");
        setTasks((prev) => prev.filter((t) => t.id !== tempTask.id));
      });
  };

  const changeStatus = (id, status) => {
    const prevTasks = [...tasks];

    // Optimistic update
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status } : t))
    );

    // Backend sync
    axios.put(`http://127.0.0.1:5000/tasks/${id}`, { status }).catch(() => {
      alert("Failed to update status");
      setTasks(prevTasks); // rollback
    });
  };

  const deleteTask = (id) => {
    const prevTasks = [...tasks];

    // Optimistic delete
    setTasks((prev) => prev.filter((t) => t.id !== id));

    axios.delete(`http://127.0.0.1:5000/tasks/${id}`).catch(() => {
      alert("Failed to delete task");
      setTasks(prevTasks); // rollback
    });
  };

  const sensors = useSensors(useSensor(PointerSensor));

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = tasks.findIndex((t) => t.id === active.id);
    const newIndex = tasks.findIndex((t) => t.id === over.id);
    setTasks(arrayMove(tasks, oldIndex, newIndex));
  };

  // Categorize tasks by status
  const categorizedTasks = {
    green: tasks.filter((t) => t.status === "green"),
    yellow: tasks.filter((t) => t.status === "yellow"),
    red: tasks.filter((t) => t.status === "red")
  };

  return (
    <div className="App">
      <h1>Task Board</h1>
      <input
        value={newTask}
        onChange={(e) => setNewTask(e.target.value)}
        placeholder="New task"
      />
      <button onClick={addTask}>Add</button>

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        {["green", "yellow", "red"].map((color) => (
          <div key={color}>
            <h2 style={{ textTransform: "capitalize" }}>{color} Tasks</h2>
            <SortableContext
              items={categorizedTasks[color].map((t) => t.id)}
              strategy={verticalListSortingStrategy}
            >
              <div className="task-list">
                {categorizedTasks[color].map((task) => (
                  <SortableTask
                    key={task.id}
                    task={task}
                    changeStatus={changeStatus}
                    deleteTask={deleteTask}
                  />
                ))}
              </div>
            </SortableContext>
          </div>
        ))}
      </DndContext>
    </div>
  );
}

export default App;
