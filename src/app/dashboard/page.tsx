"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { taskListAPI, partnerAPI } from "@/lib/api";
import { Plus, Users, CheckSquare, AlertTriangle } from "lucide-react";
import Link from "next/link";
import TaskListCard from "@/components/TaskListCard";
import CreateTaskListModal from "@/components/CreateTaskListModal";
import { useAuth } from "@/contexts/AuthContext";

interface Task {
  _id: string;
  title: string;
  description?: string;
  dueDate: string;
  status: "pending" | "in_progress" | "completed" | "overdue";
  priority: "low" | "medium" | "high" | "urgent";
  category?: string;
  isSubtask?: boolean;
  subtasks?: Task[];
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

interface Partner {
  _id: string;
  name: string;
  email: string;
}

export default function Dashboard() {
  const { user, token, loading: authLoading } = useAuth();
  const router = useRouter();
  const [taskLists, setTaskLists] = useState<TaskList[]>([]);
  const [partners, setPartners] = useState<Partner[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const fetchData = useCallback(async () => {
    if (!token) {
      console.log("No token available, redirecting to login");
      router.push("/auth/login");
      return;
    }

    try {
      const [taskListsResponse, partnersResponse] = await Promise.all([
        taskListAPI.getTaskLists(),
        partnerAPI.getPartners(),
      ]);
      setTaskLists(taskListsResponse.data.data);
      setPartners(partnersResponse.data.data);
    } catch (error: unknown) {
      console.error("Error fetching dashboard data:", error);
      // If it's an auth error, redirect to login
      if (
        error instanceof Error &&
        "response" in error &&
        (error as { response?: { status?: number } }).response?.status === 401
      ) {
        router.push("/auth/login");
      }
    } finally {
      setLoading(false);
    }
  }, [token, router]);

  useEffect(() => {
    // Wait for auth to load, then check if user is authenticated
    if (!authLoading) {
      if (!user || !token) {
        router.push("/auth/login");
        return;
      }
      fetchData();
    }
  }, [authLoading, user, token, router, fetchData]);

  // Calculate overall stats from all task lists (only parent tasks, not subtasks)
  const allParentTasks = taskLists.flatMap((list) =>
    list.tasks.filter((task) => !task.isSubtask)
  );
  const pendingTasks = allParentTasks.filter(
    (task) => task.status === "pending" || task.status === "in_progress"
  );
  const overdueTasks = allParentTasks.filter(
    (task) => task.status === "overdue"
  );
  const completedTasks = allParentTasks.filter(
    (task) => task.status === "completed"
  );

  // Removed unused upcomingTasks variable

  // Show loading while checking authentication or fetching data
  if (authLoading || loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  // If no user is authenticated, don't render anything (will redirect)
  if (!user || !token) {
    return null;
  }

  return (
    <div className="space-y-8">
      {/* Header with Create Button */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Task Lists</h1>
          <p className="text-gray-600 mt-1">Organize your tasks into lists</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors duration-200"
        >
          <Plus className="h-4 w-4 mr-2" />
          Create List
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4">
        <div className="bg-white overflow-hidden shadow rounded-lg hover:shadow-md transition-shadow duration-200">
          <div className="p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="p-3 bg-blue-50 rounded-lg">
                  <CheckSquare className="h-6 w-6 text-blue-600" />
                </div>
              </div>
              <div className="ml-4 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Pending Tasks
                  </dt>
                  <dd className="text-2xl font-bold text-gray-900">
                    {pendingTasks.length}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg hover:shadow-md transition-shadow duration-200">
          <div className="p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="p-3 bg-red-50 rounded-lg">
                  <AlertTriangle className="h-6 w-6 text-red-600" />
                </div>
              </div>
              <div className="ml-4 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Overdue Tasks
                  </dt>
                  <dd className="text-2xl font-bold text-gray-900">
                    {overdueTasks.length}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg hover:shadow-md transition-shadow duration-200">
          <div className="p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="p-3 bg-green-50 rounded-lg">
                  <CheckSquare className="h-6 w-6 text-green-600" />
                </div>
              </div>
              <div className="ml-4 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Completed Tasks
                  </dt>
                  <dd className="text-2xl font-bold text-gray-900">
                    {completedTasks.length}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg hover:shadow-md transition-shadow duration-200">
          <div className="p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="p-3 bg-purple-50 rounded-lg">
                  <Users className="h-6 w-6 text-purple-600" />
                </div>
              </div>
              <div className="ml-4 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Accountability Partners
                  </dt>
                  <dd className="text-2xl font-bold text-gray-900">
                    {partners.length}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Task Lists */}
      <div>
        <h3 className="text-lg leading-6 font-medium text-gray-900 mb-6">
          Your Task Lists
        </h3>
        {taskLists.length === 0 ? (
          <div className="text-center py-12">
            <div className="mx-auto h-12 w-12 text-gray-400">
              <CheckSquare className="h-12 w-12" />
            </div>
            <h3 className="mt-2 text-sm font-medium text-gray-900">
              No task lists
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Get started by creating your first task list.
            </p>
            <div className="mt-6">
              <button
                onClick={() => setShowCreateModal(true)}
                className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                <Plus className="h-4 w-4 mr-2" />
                Create Task List
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {taskLists.map((taskList) => (
              <TaskListCard
                key={taskList._id}
                taskList={taskList}
                onTaskListUpdate={fetchData}
              />
            ))}
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900 mb-6">
            Quick Actions
          </h3>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3">
            <button
              onClick={() => setShowCreateModal(true)}
              className="relative group bg-white p-6 focus-within:ring-2 focus-within:ring-inset focus-within:ring-indigo-500 rounded-lg border border-gray-300 hover:border-gray-400 hover:shadow-md transition-all duration-200 text-left"
            >
              <div>
                <span className="rounded-lg inline-flex p-3 bg-indigo-50 text-indigo-700 ring-4 ring-white">
                  <Plus className="h-6 w-6" />
                </span>
              </div>
              <div className="mt-4">
                <h3 className="text-lg font-medium">Create New List</h3>
                <p className="mt-2 text-sm text-gray-500">
                  Organize your tasks into a new list
                </p>
              </div>
            </button>

            <Link
              href="/dashboard/partners"
              className="relative group bg-white p-6 focus-within:ring-2 focus-within:ring-inset focus-within:ring-indigo-500 rounded-lg border border-gray-300 hover:border-gray-400 hover:shadow-md transition-all duration-200"
            >
              <div>
                <span className="rounded-lg inline-flex p-3 bg-green-50 text-green-700 ring-4 ring-white">
                  <Users className="h-6 w-6" />
                </span>
              </div>
              <div className="mt-4">
                <h3 className="text-lg font-medium">
                  <span className="absolute inset-0" aria-hidden="true" />
                  Manage Partners
                </h3>
                <p className="mt-2 text-sm text-gray-500">
                  Add or manage your accountability partners
                </p>
              </div>
            </Link>

            <Link
              href="/dashboard/tasks"
              className="relative group bg-white p-6 focus-within:ring-2 focus-within:ring-inset focus-within:ring-indigo-500 rounded-lg border border-gray-300 hover:border-gray-400 hover:shadow-md transition-all duration-200"
            >
              <div>
                <span className="rounded-lg inline-flex p-3 bg-blue-50 text-blue-700 ring-4 ring-white">
                  <CheckSquare className="h-6 w-6" />
                </span>
              </div>
              <div className="mt-4">
                <h3 className="text-lg font-medium">
                  <span className="absolute inset-0" aria-hidden="true" />
                  View All Tasks
                </h3>
                <p className="mt-2 text-sm text-gray-500">
                  See all your tasks and their progress
                </p>
              </div>
            </Link>
          </div>
        </div>
      </div>

      {/* Create Task List Modal */}
      <CreateTaskListModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onTaskListCreated={fetchData}
      />
    </div>
  );
}
