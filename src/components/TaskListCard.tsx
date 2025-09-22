"use client";

import React, { useState } from "react";
import { Plus, MoreVertical, CheckSquare, Trash2 } from "lucide-react";
import { taskListAPI, taskAPI } from "@/lib/api";
import ConfirmationModal from "./ConfirmationModal";

interface Task {
  _id: string;
  title: string;
  description?: string;
  status: "pending" | "in_progress" | "completed" | "overdue";
  priority: "low" | "medium" | "high" | "urgent";
  dueDate: string;
  subtasks?: Task[];
  isSubtask?: boolean;
  parentTask?: string;
}

interface TaskList {
  _id: string;
  name: string;
  description?: string;
  color: string;
  tasks: Task[];
  createdAt: string;
}

interface TaskListCardProps {
  taskList: TaskList;
  onTaskListUpdate: () => void;
}

export default function TaskListCard({
  taskList,
  onTaskListUpdate,
}: TaskListCardProps) {
  const [showAddTask, setShowAddTask] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskDueDate, setNewTaskDueDate] = useState("");
  const [newTaskDueTime, setNewTaskDueTime] = useState("");
  const [loading, setLoading] = useState(false);
  const [expandedTasks, setExpandedTasks] = useState<Set<string>>(new Set());
  const [showAddSubtask, setShowAddSubtask] = useState<Set<string>>(new Set());
  const [newSubtaskTitle, setNewSubtaskTitle] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteSubtaskModal, setShowDeleteSubtaskModal] = useState(false);
  const [subtaskToDelete, setSubtaskToDelete] = useState<{
    parentTaskId: string;
    subtaskId: string;
    subtaskTitle: string;
  } | null>(null);
  const [isDeletingSubtask, setIsDeletingSubtask] = useState(false);

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    setLoading(true);
    try {
      // Combine date and time if both are provided
      let dueDate = new Date(Date.now() + 24 * 60 * 60 * 1000); // Default to tomorrow

      if (newTaskDueDate) {
        if (newTaskDueTime) {
          // Combine date and time
          const [hours, minutes] = newTaskDueTime.split(":");
          dueDate = new Date(newTaskDueDate);
          dueDate.setHours(parseInt(hours), parseInt(minutes), 0, 0);
        } else {
          // Just date, set to end of day
          dueDate = new Date(newTaskDueDate);
          dueDate.setHours(23, 59, 59, 999);
        }
      }

      await taskListAPI.addTaskToList(taskList._id, {
        title: newTaskTitle.trim(),
        dueDate: dueDate.toISOString(),
        priority: "medium",
      });
      setNewTaskTitle("");
      setNewTaskDueDate("");
      setNewTaskDueTime("");
      setShowAddTask(false);
      onTaskListUpdate();
    } catch (error) {
      console.error("Error adding task:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleTaskComplete = async (taskId: string) => {
    try {
      await taskAPI.completeTask(taskId);
      onTaskListUpdate();
    } catch (error) {
      console.error("Error completing task:", error);
    }
  };

  const handleAddSubtask = async (e: React.FormEvent, parentTaskId: string) => {
    e.preventDefault();
    if (!newSubtaskTitle.trim()) return;

    setLoading(true);
    try {
      await taskListAPI.addSubtask(taskList._id, parentTaskId, {
        title: newSubtaskTitle.trim(),
        dueDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // Default to tomorrow
        priority: "medium",
      });
      setNewSubtaskTitle("");
      setShowAddSubtask(new Set());
      onTaskListUpdate();
    } catch (error) {
      console.error("Error adding subtask:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveSubtask = (
    parentTaskId: string,
    subtaskId: string,
    subtaskTitle: string
  ) => {
    setSubtaskToDelete({ parentTaskId, subtaskId, subtaskTitle });
    setShowDeleteSubtaskModal(true);
  };

  const confirmDeleteSubtask = async () => {
    if (!subtaskToDelete) return;

    setIsDeletingSubtask(true);
    try {
      await taskListAPI.removeSubtask(
        taskList._id,
        subtaskToDelete.parentTaskId,
        subtaskToDelete.subtaskId
      );
      setShowDeleteSubtaskModal(false);
      setSubtaskToDelete(null);
      onTaskListUpdate();
    } catch (error) {
      console.error("Error removing subtask:", error);
      alert("Failed to delete subtask. Please try again.");
    } finally {
      setIsDeletingSubtask(false);
    }
  };

  const toggleTaskExpansion = (taskId: string) => {
    const newExpanded = new Set(expandedTasks);
    if (newExpanded.has(taskId)) {
      newExpanded.delete(taskId);
    } else {
      newExpanded.add(taskId);
    }
    setExpandedTasks(newExpanded);
  };

  const toggleAddSubtask = (taskId: string) => {
    const newShowAdd = new Set(showAddSubtask);
    if (newShowAdd.has(taskId)) {
      newShowAdd.delete(taskId);
    } else {
      newShowAdd.add(taskId);
    }
    setShowAddSubtask(newShowAdd);
  };

  const handleDeleteTaskList = () => {
    setShowDropdown(false); // Close dropdown first
    setShowDeleteModal(true); // Show confirmation modal
  };

  const confirmDeleteTaskList = async () => {
    setIsDeleting(true);
    try {
      await taskListAPI.deleteTaskList(taskList._id);
      setShowDeleteModal(false);
      onTaskListUpdate();
    } catch (error) {
      console.error("Error deleting task list:", error);
      alert("Failed to delete task list. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "urgent":
        return "text-red-600";
      case "high":
        return "text-orange-600";
      case "medium":
        return "text-yellow-600";
      case "low":
        return "text-green-600";
      default:
        return "text-gray-600";
    }
  };

  // Filter out subtasks from main task display - only show parent tasks
  const parentTasks = taskList.tasks.filter((task) => !task.isSubtask);

  const completedTasks = parentTasks.filter(
    (task) => task.status === "completed"
  );
  const pendingTasks = parentTasks.filter(
    (task) => task.status !== "completed"
  );

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow duration-200">
      {/* Header */}
      <div className="p-4 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div
              className="w-4 h-4 rounded-full"
              style={{ backgroundColor: taskList.color }}
            />
            <h3 className="text-lg font-semibold text-gray-900">
              {taskList.name}
            </h3>
            <span className="text-sm text-gray-500">
              ({parentTasks.length})
            </span>
          </div>
          <div className="relative">
            <button
              onClick={() => setShowDropdown(!showDropdown)}
              className="p-1 text-gray-400 hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 rounded"
            >
              <MoreVertical className="h-4 w-4" />
            </button>

            {showDropdown && (
              <>
                {/* Backdrop to close dropdown when clicking outside */}
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setShowDropdown(false)}
                />

                {/* Dropdown menu */}
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg border border-gray-200 z-20">
                  <div className="py-1">
                    <button
                      onClick={handleDeleteTaskList}
                      className="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 hover:text-red-700 transition-colors duration-200"
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete List
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
        {taskList.description && (
          <p className="text-sm text-gray-600 mt-1">{taskList.description}</p>
        )}
      </div>

      {/* Add Task Input */}
      <div className="p-4 border-b border-gray-100">
        {showAddTask ? (
          <form onSubmit={handleAddTask} className="space-y-3">
            <div className="flex items-center space-x-2 max-w-full">
              <button
                type="submit"
                disabled={loading || !newTaskTitle.trim()}
                className="p-1 text-gray-400 hover:text-gray-600 disabled:opacity-50 flex-shrink-0"
              >
                <Plus className="h-4 w-4" />
              </button>
              <input
                type="text"
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder="Add a task"
                className="flex-1 text-sm border-none outline-none bg-transparent placeholder-gray-400 min-w-0"
                autoFocus
              />
              <button
                type="button"
                onClick={() => {
                  setShowAddTask(false);
                  setNewTaskTitle("");
                  setNewTaskDueDate("");
                  setNewTaskDueTime("");
                }}
                className="text-gray-400 hover:text-gray-600 text-sm flex-shrink-0 whitespace-nowrap"
              >
                Cancel
              </button>
            </div>
            <div className="flex items-center space-x-2 ml-6">
              <input
                type="date"
                value={newTaskDueDate}
                onChange={(e) => setNewTaskDueDate(e.target.value)}
                className="text-xs border border-gray-200 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                min={new Date().toISOString().split("T")[0]}
              />
              <input
                type="time"
                value={newTaskDueTime}
                onChange={(e) => setNewTaskDueTime(e.target.value)}
                className="text-xs border border-gray-200 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>
          </form>
        ) : (
          <button
            onClick={() => setShowAddTask(true)}
            className="flex items-center space-x-2 text-gray-500 hover:text-gray-700 w-full text-left"
          >
            <Plus className="h-4 w-4" />
            <span className="text-sm">Add a task</span>
          </button>
        )}
      </div>

      {/* Tasks List */}
      <div className="p-4">
        {pendingTasks.length === 0 && completedTasks.length === 0 ? (
          <p className="text-sm text-gray-500 text-center py-4">No tasks yet</p>
        ) : (
          <div className="space-y-2">
            {/* Pending Tasks */}
            {pendingTasks.map((task) => (
              <div key={task._id} className="space-y-1">
                <div className="flex items-start space-x-3 group">
                  <button
                    onClick={() => handleTaskComplete(task._id)}
                    className="mt-0.5 p-1 text-gray-300 hover:text-gray-500 transition-colors"
                  >
                    <CheckSquare className="h-4 w-4" />
                  </button>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-gray-900 group-hover:text-gray-700">
                        {task.title}
                      </p>
                      <div className="flex items-center space-x-1">
                        {task.subtasks && task.subtasks.length > 0 && (
                          <button
                            onClick={() => toggleTaskExpansion(task._id)}
                            className="text-xs text-gray-400 hover:text-gray-600"
                          >
                            {expandedTasks.has(task._id) ? "▼" : "▶"}{" "}
                            {task.subtasks.length}
                          </button>
                        )}
                        <button
                          onClick={() => toggleAddSubtask(task._id)}
                          className="text-xs text-gray-400 hover:text-gray-600"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                    {task.description && (
                      <p className="text-xs text-gray-500 mt-1">
                        {task.description}
                      </p>
                    )}
                    <div className="flex items-center space-x-2 mt-1">
                      <span
                        className={`text-xs ${getPriorityColor(task.priority)}`}
                      >
                        {task.priority}
                      </span>
                      <span className="text-xs text-gray-400">
                        Due: {new Date(task.dueDate).toLocaleDateString()}{" "}
                        {new Date(task.dueDate).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Add Subtask Form */}
                {showAddSubtask.has(task._id) && (
                  <div className="ml-8 pl-4 border-l-2 border-gray-200">
                    <form
                      onSubmit={(e) => handleAddSubtask(e, task._id)}
                      className="flex items-center space-x-2 max-w-full"
                    >
                      <button
                        type="submit"
                        disabled={loading || !newSubtaskTitle.trim()}
                        className="p-1 text-gray-400 hover:text-gray-600 disabled:opacity-50 flex-shrink-0"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                      <input
                        type="text"
                        value={newSubtaskTitle}
                        onChange={(e) => setNewSubtaskTitle(e.target.value)}
                        placeholder="Add subtask"
                        className="flex-1 text-xs border-none outline-none bg-transparent placeholder-gray-400 min-w-0"
                        autoFocus
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setShowAddSubtask(new Set());
                          setNewSubtaskTitle("");
                        }}
                        className="text-gray-400 hover:text-gray-600 text-xs flex-shrink-0 whitespace-nowrap"
                      >
                        Cancel
                      </button>
                    </form>
                  </div>
                )}

                {/* Subtasks */}
                {task.subtasks &&
                  task.subtasks.length > 0 &&
                  expandedTasks.has(task._id) && (
                    <div className="ml-8 pl-4 border-l-2 border-gray-200 space-y-1">
                      {task.subtasks.map((subtask) => (
                        <div
                          key={subtask._id}
                          className="flex items-start space-x-2 group"
                        >
                          <button
                            onClick={() => handleTaskComplete(subtask._id)}
                            className="mt-0.5 p-1 text-gray-300 hover:text-gray-500 transition-colors"
                          >
                            <CheckSquare className="h-3 w-3" />
                          </button>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs text-gray-700 group-hover:text-gray-900">
                              {subtask.title}
                            </p>
                            <div className="flex items-center space-x-2 mt-1">
                              <span
                                className={`text-xs ${getPriorityColor(
                                  subtask.priority
                                )}`}
                              >
                                {subtask.priority}
                              </span>
                              <span className="text-xs text-gray-400">
                                Due:{" "}
                                {new Date(subtask.dueDate).toLocaleDateString()}{" "}
                                {new Date(subtask.dueDate).toLocaleTimeString(
                                  [],
                                  {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  }
                                )}
                              </span>
                            </div>
                          </div>
                          <button
                            onClick={() =>
                              handleRemoveSubtask(
                                task._id,
                                subtask._id,
                                subtask.title
                              )
                            }
                            className="text-gray-300 hover:text-red-500 transition-colors"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
              </div>
            ))}

            {/* Completed Tasks */}
            {completedTasks.length > 0 && (
              <div className="pt-2 border-t border-gray-100">
                <div className="flex items-center space-x-2 text-xs text-gray-500 mb-2">
                  <CheckSquare className="h-3 w-3" />
                  <span>Completed ({completedTasks.length})</span>
                </div>
                {completedTasks.slice(0, 3).map((task) => (
                  <div
                    key={task._id}
                    className="flex items-start space-x-3 opacity-60"
                  >
                    <CheckSquare className="h-4 w-4 text-green-500 mt-0.5" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-500 line-through">
                        {task.title}
                      </p>
                    </div>
                  </div>
                ))}
                {completedTasks.length > 3 && (
                  <p className="text-xs text-gray-400 mt-1">
                    +{completedTasks.length - 3} more completed
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={confirmDeleteTaskList}
        title="Delete Task List"
        message={`Are you sure you want to delete "${taskList.name}"? This will also delete all tasks in this list. This action cannot be undone.`}
        confirmText="Delete List"
        cancelText="Cancel"
        type="danger"
        loading={isDeleting}
      />

      {/* Delete Subtask Confirmation Modal */}
      <ConfirmationModal
        isOpen={showDeleteSubtaskModal}
        onClose={() => {
          setShowDeleteSubtaskModal(false);
          setSubtaskToDelete(null);
        }}
        onConfirm={confirmDeleteSubtask}
        title="Delete Subtask"
        message={`Are you sure you want to delete "${subtaskToDelete?.subtaskTitle}"? This action cannot be undone.`}
        confirmText="Delete Subtask"
        cancelText="Cancel"
        type="danger"
        loading={isDeletingSubtask}
      />
    </div>
  );
}
