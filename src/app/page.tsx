"use client";

import { useState, useEffect, useCallback } from "react";

interface Meeting {
  id: string;
  title: string;
  date: string;
  attendees: string;
  agenda: string;
  notes: string;
  actionItems: { text: string; assignee: string; done: boolean }[];
  decisions: string;
  followUp: string;
}

const KEY = "meeting_notes";
const get = (): Meeting[] => typeof window !== "undefined" ? JSON.parse(localStorage.getItem(KEY) || "[]") : [];
const save = (m: Meeting[]) => localStorage.setItem(KEY, JSON.stringify(m));

export default function Home() {
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [selected, setSelected] = useState<string | null>(null);

  const refresh = useCallback(() => setMeetings(get()), []);
  useEffect(() => { refresh(); }, [refresh]);

  const current = meetings.find((m) => m.id === selected);

  const create = () => {
    const items = get();
    const m: Meeting = {
      id: crypto.randomUUID(),
      title: "New Meeting",
      date: new Date().toISOString().split("T")[0],
      attendees: "",
      agenda: "",
      notes: "",
      actionItems: [],
      decisions: "",
      followUp: "",
    };
    items.unshift(m);
    save(items);
    setSelected(m.id);
    refresh();
  };

  const update = (updates: Partial<Meeting>) => {
    if (!selected) return;
    const items = get();
    const idx = items.findIndex((m) => m.id === selected);
    if (idx >= 0) { items[idx] = { ...items[idx], ...updates }; save(items); refresh(); }
  };

  const addAction = () => {
    if (!current) return;
    update({ actionItems: [...current.actionItems, { text: "", assignee: "", done: false }] });
  };

  const updateAction = (idx: number, field: string, value: any) => {
    if (!current) return;
    const items = [...current.actionItems];
    items[idx] = { ...items[idx], [field]: value };
    update({ actionItems: items });
  };

  const exportMarkdown = () => {
    if (!current) return;
    const md = `# ${current.title}
**Date:** ${current.date}
**Attendees:** ${current.attendees}

## Agenda
${current.agenda}

## Notes
${current.notes}

## Action Items
${current.actionItems.map((a) => `- [${a.done ? "x" : " "}] ${a.text} (${a.assignee})`).join("\n")}

## Decisions
${current.decisions}

## Follow-up
${current.followUp}`;
    navigator.clipboard.writeText(md);
  };

  return (
    <main className="min-h-screen flex">
      {/* Sidebar */}
      <div className="w-64 border-r border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4 space-y-4 overflow-y-auto shrink-0">
        <div className="flex justify-between items-center">
          <h1 className="font-bold">📋 Meetings</h1>
          <button onClick={create} className="text-sm bg-blue-600 text-white px-3 py-1 rounded-lg">+</button>
        </div>
        {meetings.map((m) => (
          <button key={m.id} onClick={() => setSelected(m.id)}
            className={`w-full text-left rounded-lg px-3 py-2 text-sm ${selected === m.id ? "bg-blue-50 dark:bg-blue-900/20" : "hover:bg-gray-50 dark:hover:bg-gray-800"}`}>
            <p className="font-medium truncate">{m.title}</p>
            <p className="text-xs text-gray-400">{m.date}</p>
          </button>
        ))}
      </div>

      {/* Editor */}
      <div className="flex-1 p-6 overflow-y-auto">
        {current ? (
          <div className="max-w-3xl mx-auto space-y-4">
            <div className="flex justify-between items-start">
              <input type="text" value={current.title} onChange={(e) => update({ title: e.target.value })}
                className="text-2xl font-bold bg-transparent w-full" />
              <button onClick={exportMarkdown} className="px-3 py-1.5 bg-blue-600 text-white rounded-lg text-sm shrink-0 ml-4">📋 Export MD</button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <input type="date" value={current.date} onChange={(e) => update({ date: e.target.value })}
                className="rounded border px-3 py-2 text-sm dark:bg-gray-800" />
              <input type="text" value={current.attendees} onChange={(e) => update({ attendees: e.target.value })}
                placeholder="Attendees (comma separated)" className="rounded border px-3 py-2 text-sm dark:bg-gray-800" />
            </div>

            <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-800">
              <h3 className="text-sm font-semibold mb-2">📝 Agenda</h3>
              <textarea value={current.agenda} onChange={(e) => update({ agenda: e.target.value })} rows={3}
                className="w-full bg-transparent text-sm resize-none" placeholder="Meeting agenda..." />
            </div>

            <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-800">
              <h3 className="text-sm font-semibold mb-2">💬 Notes</h3>
              <textarea value={current.notes} onChange={(e) => update({ notes: e.target.value })} rows={8}
                className="w-full bg-transparent text-sm resize-none" placeholder="Meeting notes..." />
            </div>

            <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-800">
              <div className="flex justify-between items-center mb-2">
                <h3 className="text-sm font-semibold">✅ Action Items</h3>
                <button onClick={addAction} className="text-xs bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded">+ Add</button>
              </div>
              {current.actionItems.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2 py-1">
                  <input type="checkbox" checked={item.done} onChange={(e) => updateAction(idx, "done", e.target.checked)} />
                  <input type="text" value={item.text} onChange={(e) => updateAction(idx, "text", e.target.value)}
                    placeholder="Action item" className={`flex-1 bg-transparent text-sm ${item.done ? "line-through text-gray-400" : ""}`} />
                  <input type="text" value={item.assignee} onChange={(e) => updateAction(idx, "assignee", e.target.value)}
                    placeholder="@assignee" className="w-24 bg-transparent text-xs text-blue-500" />
                </div>
              ))}
            </div>

            <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-800">
              <h3 className="text-sm font-semibold mb-2">🔨 Decisions</h3>
              <textarea value={current.decisions} onChange={(e) => update({ decisions: e.target.value })} rows={3}
                className="w-full bg-transparent text-sm resize-none" placeholder="Key decisions made..." />
            </div>

            <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-800">
              <h3 className="text-sm font-semibold mb-2">📅 Follow-up</h3>
              <textarea value={current.followUp} onChange={(e) => update({ followUp: e.target.value })} rows={2}
                className="w-full bg-transparent text-sm resize-none" placeholder="Next steps and follow-up items..." />
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center h-full text-gray-400">
            <div className="text-center">
              <p className="text-6xl mb-4">📋</p>
              <p>Select or create a meeting</p>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
