import React, { useEffect, useState } from 'react';
import { Sun, Moon, Save, Server, CheckCircle2, AlertCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import apiClient from '../services/api';

export default function SettingsPage() {
  const { settings, updateSettings, toggleTheme, addToast } = useApp();
  const [form, setForm] = useState({
    adminName: settings.adminName,
    adminEmail: settings.adminEmail,
    institutionName: settings.institutionName,
    academicTerm: settings.academicTerm,
    defaultPageSize: settings.defaultPageSize,
    compactRows: settings.compactRows,
    showIntelligenceOnDashboard: settings.showIntelligenceOnDashboard,
  });

  const [apiStatus, setApiStatus] = useState('checking');

  useEffect(() => {
    apiClient
      .get('/health/')
      .then(() => setApiStatus('online'))
      .catch(() => setApiStatus('offline'));
  }, []);

  const handleSave = (e) => {
    e.preventDefault();
    updateSettings({
      ...form,
      adminName: form.adminName.trim() || 'Administrator',
      institutionName: form.institutionName.trim() || 'StudentSphere University',
      defaultPageSize: Number(form.defaultPageSize) || 10,
    });
    addToast({
      type: 'success',
      title: 'Preferences saved',
      description: 'Your StudentSphere workspace settings have been updated.',
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Settings
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Configure administrator profile, appearance, and institutional workspace preferences.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <form onSubmit={handleSave} className="space-y-6 lg:col-span-2">
          {/* Profile Settings */}
          <section className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Administrator Profile
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Displayed in the dashboard greeting and header navigation.
            </p>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Display Name
                </label>
                <input
                  type="text"
                  value={form.adminName}
                  onChange={(e) => setForm((p) => ({ ...p, adminName: e.target.value }))}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Administrator Email
                </label>
                <input
                  type="email"
                  value={form.adminEmail}
                  onChange={(e) => setForm((p) => ({ ...p, adminEmail: e.target.value }))}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Institution Name
                </label>
                <input
                  type="text"
                  value={form.institutionName}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, institutionName: e.target.value }))
                  }
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Active Academic Term
                </label>
                <input
                  type="text"
                  value={form.academicTerm}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, academicTerm: e.target.value }))
                  }
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
            </div>
          </section>

          {/* Application Preferences */}
          <section className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Application Preferences
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Customize table density, pagination, and theme mode.
            </p>

            <div className="mt-5 space-y-4">
              <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-100 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/50">
                <div>
                  <p className="text-sm font-medium text-slate-900 dark:text-white">
                    Color Theme
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Switch between light off-white and dark slate interface.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  {settings.theme === 'dark' ? (
                    <>
                      <Sun className="h-4 w-4 text-amber-400" />
                      Light Mode
                    </>
                  ) : (
                    <>
                      <Moon className="h-4 w-4 text-indigo-600" />
                      Dark Mode
                    </>
                  )}
                </button>
              </div>

              <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-100 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/50">
                <div>
                  <p className="text-sm font-medium text-slate-900 dark:text-white">
                    Directory Page Size
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Number of student rows requested per page.
                  </p>
                </div>
                <select
                  value={form.defaultPageSize}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, defaultPageSize: Number(e.target.value) }))
                  }
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-900"
                >
                  <option value={5}>5 per page</option>
                  <option value={10}>10 per page</option>
                  <option value={15}>15 per page</option>
                  <option value={25}>25 per page</option>
                </select>
              </div>

              <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-slate-100 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/50">
                <div>
                  <p className="text-sm font-medium text-slate-900 dark:text-white">
                    Compact Table Rows
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Reduce vertical row padding in the Student Directory.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={form.compactRows}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, compactRows: e.target.checked }))
                  }
                  className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
              </label>

              <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-slate-100 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/50">
                <div>
                  <p className="text-sm font-medium text-slate-900 dark:text-white">
                    Show Student Insights on Dashboard
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Display the rule-based Student Intelligence Engine panel on the main overview.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={form.showIntelligenceOnDashboard}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      showIntelligenceOnDashboard: e.target.checked,
                    }))
                  }
                  className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
              </label>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-700 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-800 dark:bg-indigo-600 dark:hover:bg-indigo-500"
              >
                <Save className="h-4 w-4" />
                Save Preferences
              </button>
            </div>
          </section>
        </form>

        {/* System Information */}
        <aside className="space-y-6">
          <div className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-2">
              <Server className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Platform Information
              </h2>
            </div>

            <dl className="mt-4 space-y-3 text-xs">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 dark:border-slate-800">
                <dt className="text-slate-500">Application</dt>
                <dd className="font-semibold text-slate-800 dark:text-slate-200">
                  StudentSphere v1.0
                </dd>
              </div>
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 dark:border-slate-800">
                <dt className="text-slate-500">Backend API</dt>
                <dd className="flex items-center gap-1.5 font-medium">
                  {apiStatus === 'online' ? (
                    <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Connected
                    </span>
                  ) : apiStatus === 'offline' ? (
                    <span className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400">
                      <AlertCircle className="h-3.5 w-3.5" />
                      Offline
                    </span>
                  ) : (
                    <span className="text-slate-400">Checking...</span>
                  )}
                </dd>
              </div>
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 dark:border-slate-800">
                <dt className="text-slate-500">Frontend Stack</dt>
                <dd className="font-mono text-slate-700 dark:text-slate-300">
                  React + Vite + Tailwind
                </dd>
              </div>
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 dark:border-slate-800">
                <dt className="text-slate-500">Backend Stack</dt>
                <dd className="font-mono text-slate-700 dark:text-slate-300">
                  Django + DRF
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-slate-500">Intelligence Engine</dt>
                <dd className="font-medium text-indigo-700 dark:text-indigo-300">
                  Deterministic Rules (v1)
                </dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </div>
  );
}
