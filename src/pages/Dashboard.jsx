// pages/Dashboard.jsx
import React, { useState } from 'react';
import { useTasks } from '../hooks/useTasks';
import TaskStats from '../components/TaskStats';
import TaskList from '../components/TaskList';
import TaskForm from '../components/TaskForm';
import { FaPlus } from 'react-icons/fa';

export default function Dashboard() {
  const {
    tasks,
    loading,
    pagination,
    filters,
    stats,
    createTask,
    updateTask,
    deleteTask,
    setFilter,
    setPage,
    refresh
  } = useTasks();

  const [showForm, setShowForm] = useState(false);

  const handleCreate = async (taskData) => {
    await createTask(taskData);
    setShowForm(false);
  };

  const handleUpdate = async (taskData) => {
    // Note: TaskForm passes back the whole object with `id` when editing
    const id = taskData.id || taskData._id;
    await updateTask(id, taskData);
  };

  const handleFiltersChange = (newFilters) => {
    // Map the UI filters to TaskContext filters
    if (newFilters.search !== undefined) setFilter('search', newFilters.search || '');
    if (newFilters.status !== undefined) setFilter('status', newFilters.status || '');
    if (newFilters.priority !== undefined) setFilter('priority', newFilters.priority || '');
    if (newFilters.page !== undefined) setPage(newFilters.page);
  };

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-6 space-y-8">
      <TaskStats stats={stats} />

      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800">Your Tasks</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="btn-primary flex items-center gap-2"
        >
          <FaPlus /> {showForm ? 'Close Form' : 'New Task'}
        </button>
      </div>

      {showForm && (
        <div className="glass-card p-6 border border-purple-100 animate-slide-down">
          <TaskForm
            onCreate={handleCreate}
            onClose={() => setShowForm(false)}
            initialData={null}
            isEditing={false}
          />
        </div>
      )}

      <TaskList
        tasks={tasks}
        loading={loading}
        pagination={pagination}
        filters={filters}
        onUpdateFilters={handleFiltersChange}
        onUpdate={handleUpdate}
        onDelete={deleteTask}
        onRefresh={refresh}
      />
    </div>
  );
}