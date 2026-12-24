'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { formatCurrency, formatDate } from '@/lib/utils';
import { CheckSquare, FolderKanban, Plus } from 'lucide-react';

const projectStatuses = ['Not Started', 'In Progress', 'On Hold', 'Review', 'Completed', 'Cancelled'];
const taskStatuses = ['Todo', 'In Progress', 'Review', 'Completed'];

export default function AdminProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    async function loadProjects() {
      try {
        const supabase = createClient();
        const { data: projectRows, error } = await supabase
          .from('projects')
          .select('*')
          .order('created_at', { ascending: false });

        if (error) throw new Error(error.message || 'Unable to load projects.');

        const clientIds = [...new Set((projectRows || []).map((project) => project.client_id).filter(Boolean))];
        const orderIds = [...new Set((projectRows || []).map((project) => project.order_id).filter(Boolean))];
        let clients = [];
        let orders = [];

        if (clientIds.length) {
          const { data, error: clientError } = await supabase
            .from('clients')
            .select('id, client_name, company_name')
            .in('id', clientIds);
          if (clientError) throw new Error(`Project clients could not be loaded: ${clientError.message}`);
          clients = data || [];
        }

        if (orderIds.length) {
          const { data, error: orderError } = await supabase
            .from('orders')
            .select('id, order_number')
            .in('id', orderIds);
          if (orderError) throw new Error(`Project orders could not be loaded: ${orderError.message}`);
          orders = data || [];
        }

        const projectIds = (projectRows || []).map((project) => project.id);
        let tasks = [];
        if (projectIds.length) {
          const { data, error: taskError } = await supabase
            .from('project_tasks')
            .select('*')
            .in('project_id', projectIds)
            .order('created_at', { ascending: true });
          if (taskError) throw new Error(`Project tasks could not be loaded: ${taskError.message}`);
          tasks = data || [];
        }

        const clientsById = new Map(clients.map((client) => [client.id, client]));
        const ordersById = new Map(orders.map((order) => [order.id, order]));
        setProjects((projectRows || []).map((project) => ({
          ...project,
          client: clientsById.get(project.client_id) || null,
          order: ordersById.get(project.order_id) || null,
          tasks: tasks.filter((task) => task.project_id === project.id),
        })));
        setLoadError('');
      } catch (err) {
        setLoadError(err instanceof Error ? err.message : 'Unable to load projects.');
      } finally {
        setLoading(false);
      }
    }

    loadProjects();
  }, []);

  const updateProjectStatus = async (projectId, status) => {
    const previousStatus = projects.find((project) => project.id === projectId)?.status;
    setProjects((prev) => prev.map((project) => (
      project.id === projectId ? { ...project, status } : project
    )));

    const supabase = createClient();
    const { error } = await supabase.from('projects').update({ status }).eq('id', projectId);
    if (error) {
      setProjects((prev) => prev.map((project) => (
        project.id === projectId ? { ...project, status: previousStatus } : project
      )));
      alert(`Project status could not be saved: ${error.message}`);
    }
  };

  const addTask = async (projectId, event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const taskName = String(formData.get('task_name') || '').trim();
    if (!taskName) return;

    const submitButton = form.querySelector('button[type="submit"]');
    if (submitButton) submitButton.disabled = true;

    try {
      const supabase = createClient();
      const { data: task, error } = await supabase
        .from('project_tasks')
        .insert({ project_id: projectId, task_name: taskName, status: 'Todo' })
        .select('*')
        .single();

      if (error) {
        const message = error?.message || 'Unknown database error.';
        throw new Error(message);
      }

      setProjects((prev) => prev.map((project) => (
        project.id === projectId
          ? { ...project, tasks: [...(project.tasks || []), task] }
          : project
      )));
      form.reset();
    } catch (err) {
      const message = err && typeof err === 'object' && 'message' in err ? String(err.message) : 'Unknown database error.';
      alert(`Task could not be added: ${message}`);
    } finally {
      if (submitButton) submitButton.disabled = false;
    }
  };

  const updateTaskStatus = async (projectId, taskId, status) => {
    const project = projects.find((item) => item.id === projectId);
    const previousStatus = project?.tasks?.find((task) => task.id === taskId)?.status;
    setProjects((prev) => prev.map((item) => item.id === projectId
      ? { ...item, tasks: item.tasks.map((task) => task.id === taskId ? { ...task, status } : task) }
      : item
    ));

    const supabase = createClient();
    const { error } = await supabase.from('project_tasks').update({ status }).eq('id', taskId);
    if (error) {
      setProjects((prev) => prev.map((item) => item.id === projectId
        ? { ...item, tasks: item.tasks.map((task) => task.id === taskId ? { ...task, status: previousStatus } : task) }
        : item
      ));
      alert(`Task status could not be saved: ${error.message}`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-heading">
            Project & Task Management
          </h1>
          <p className="text-slate-400 text-xs mt-1">
            Projects created from confirmed client orders.
          </p>
        </div>
      </div>

      {loadError && (
        <div role="alert" className="rounded-xl border border-rose-800 bg-rose-950/50 px-4 py-3 text-xs text-rose-200">
          Projects could not be loaded from Supabase: {loadError}
        </div>
      )}

      {/* Projects Kanban Grid */}
      {loading ? (
        <p className="py-10 text-center text-sm text-slate-400">Loading projects...</p>
      ) : projects.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 py-12 text-center">
          <FolderKanban className="mx-auto h-8 w-8 text-slate-500" />
          <p className="mt-3 text-sm font-semibold text-white">No projects yet</p>
          <p className="mt-1 text-xs text-slate-400">Create a project from an order in Order Management.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {projects.map((proj) => (
          <div
            key={proj.id}
            className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 hover:border-indigo-500/40 transition-all space-y-4"
          >
            <div className="flex justify-between items-start">
              <div>
                <span className="px-2.5 py-1 bg-indigo-950/80 border border-indigo-800/60 rounded-full text-[10px] font-mono font-bold text-indigo-300">
                  {proj.project_code}
                </span>
                <h3 className="text-base font-bold text-white font-heading mt-2">{proj.project_name}</h3>
                <p className="text-xs text-slate-400">Client: {proj.client?.client_name || 'Client'}</p>
                {proj.order?.order_number && (
                  <p className="mt-1 text-[10px] text-slate-500">Order: {proj.order.order_number}</p>
                )}
              </div>

              <select
                aria-label={`Project status for ${proj.project_name}`}
                value={proj.status || 'In Progress'}
                onChange={(event) => updateProjectStatus(proj.id, event.target.value)}
                className="max-w-36 rounded-lg border border-slate-700 bg-slate-950 px-2 py-1.5 text-[10px] font-bold text-indigo-200"
              >
                {projectStatuses.map((status) => <option key={status} value={status}>{status}</option>)}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs bg-slate-950 p-3 rounded-xl border border-slate-800/80">
              <div>
                <span className="text-slate-500 block">Assigned To:</span>
                <span className="font-semibold text-white">{proj.assigned_person}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Project Type:</span>
                <span className="font-semibold text-white">{proj.project_type || 'General'}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Deadline:</span>
                <span className="font-semibold text-amber-400">{formatDate(proj.deadline)}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Budget:</span>
                <span className="font-semibold text-white">{formatCurrency(proj.budget)}</span>
              </div>
            </div>

            <div className="space-y-3 border-t border-slate-800 pt-4">
              <div className="flex items-center justify-between">
                <h4 className="text-[11px] font-bold uppercase text-slate-300">Tasks</h4>
                <span className="text-[10px] text-slate-500">{proj.tasks?.length || 0}</span>
              </div>
              {proj.tasks?.length ? (
                <ul className="space-y-2">
                  {proj.tasks.map((task) => (
                    <li key={task.id} className="flex items-center gap-2 rounded-lg bg-slate-950 px-3 py-2">
                      <CheckSquare className={`h-4 w-4 shrink-0 ${task.status === 'Completed' ? 'text-emerald-400' : 'text-slate-500'}`} />
                      <span className={`min-w-0 flex-1 truncate text-xs ${task.status === 'Completed' ? 'text-slate-500 line-through' : 'text-slate-200'}`}>
                        {task.task_name}
                      </span>
                      <select
                        aria-label={`Status for task ${task.task_name}`}
                        value={task.status || 'Todo'}
                        onChange={(event) => updateTaskStatus(proj.id, task.id, event.target.value)}
                        className="max-w-32 rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-[10px] text-slate-200"
                      >
                        {taskStatuses.map((status) => <option key={status} value={status}>{status}</option>)}
                      </select>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-slate-500">No tasks added yet.</p>
              )}
              <form onSubmit={(event) => addTask(proj.id, event)} className="flex gap-2">
                <input
                  name="task_name"
                  required
                  maxLength={255}
                  placeholder="Add a task"
                  aria-label={`New task for ${proj.project_name}`}
                  className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
                <button
                  type="submit"
                  title="Add task"
                  className="inline-flex items-center gap-1 rounded-lg bg-teal-700 px-3 py-2 text-xs font-bold text-white hover:bg-teal-600 disabled:opacity-50"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add
                </button>
              </form>
            </div>
          </div>
        ))}
        </div>
      )}
    </div>
  );
}
