import { useState, useEffect } from "react";
import {
  BriefcaseIcon,
  CheckCircleIcon,
  ChatBubbleLeftRightIcon,
  XCircleIcon,
} from "@heroicons/react/24/outline";

interface Application {
  id: string;
  company: string;
  position: string;
  url?: string;
  date: string;
  status: string;
  notes: string;
  salary: string;
  location: string;
  source: string;
}

export default function Home() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("");
  const [editing, setEditing] = useState<Application | null>(null);

  const [form, setForm] = useState<Application>({
    id: "",
    company: "",
    position: "",
    url: "",
    date: "",
    status: "Applied",
    notes: "",
    salary: "",
    location: "",
    source: "LinkedIn",
  });

  useEffect(() => {
    const stored = localStorage.getItem("applications");

    if (stored) {
      setApplications(JSON.parse(stored));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(
      "applications",
      JSON.stringify(applications)
    );
  }, [applications]);

  const resetForm = () => {
    setForm({
      id: "",
      company: "",
      position: "",
      url: "",
      date: "",
      status: "Applied",
      notes: "",
      salary: "",
      location: "",
      source: "LinkedIn",
    });

    setEditing(null);
  };

  const saveJob = (e: React.FormEvent) => {
    e.preventDefault();

    if (form.company.trim().length < 2) {
      alert("Company name is required");
      return;
    }

    if (!form.position.trim()) {
      alert("Position is required");
      return;
    }

    if (!form.date) {
      alert("Date is required");
      return;
    }

    const duplicate = applications.some(
      (a) =>
        a.company.toLowerCase() ===
          form.company.toLowerCase() &&
        a.position.toLowerCase() ===
          form.position.toLowerCase() &&
        a.id !== form.id
    );

    if (duplicate) {
      alert("Application already exists");
      return;
    }

    if (editing) {
      setApplications(
        applications.map((a) =>
          a.id === editing.id ? form : a
        )
      );
    } else {
      setApplications([
        ...applications,
        {
          ...form,
          id: Date.now().toString(),
        },
      ]);
    }

    resetForm();
  };
const editJob = (app: Application) => {
  setEditing(app);
  setForm(app);
};
  const deleteJob = (id: string) => {
    if (confirm("Delete this application?")) {
      setApplications(
        applications.filter((a) => a.id !== id)
      );
    }
  };

  const filtered = applications.filter((a) => {
    const matchesSearch =
      a.company
        .toLowerCase()
        .includes(search.toLowerCase()) ||
      a.position
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesFilter = filter
      ? a.status === filter
      : true;

    return matchesSearch && matchesFilter;
  });

  const stats = {
    total: applications.length,
    interviews: applications.filter(
      (a) =>
        a.status === "Interview" ||
        a.status === "Final Round"
    ).length,

    offers: applications.filter(
      (a) => a.status === "Offer"
    ).length,

    rejected: applications.filter(
      (a) => a.status === "Rejected"
    ).length,
  };

  const exportCSV = () => {
    const headers = [
      "Company",
      "Position",
      "Location",
      "Salary",
      "Source",
      "Status",
      "Date",
      "URL",
      "Notes",
    ];

    const rows = applications.map((a) => [
      a.company,
      a.position,
      a.location,
      a.salary,
      a.source,
      a.status,
      a.date,
      a.url || "",
      a.notes,
    ]);

    const csv = [headers, ...rows]
      .map((r) => r.join(","))
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv",
    });

    const link = document.createElement("a");

    link.href = URL.createObjectURL(blob);

    link.download = "applications.csv";

    link.click();
  };
    return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <header className="bg-white border-b p-6">
        <h1 className="text-3xl font-bold">
          ApplyFlow Job Tracker
        </h1>

        <p className="text-gray-500">
          Track and manage your applications
        </p>
      </header>

      <main className="p-6 space-y-6">

        {/* Dashboard */}

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">

          <div className="bg-blue-600 text-white p-4 rounded-lg text-center">
            <BriefcaseIcon className="h-8 w-8 mx-auto mb-2" />
            <p className="text-2xl font-bold">
              {stats.total}
            </p>
            <p>Total</p>
          </div>

          <div className="bg-yellow-500 text-white p-4 rounded-lg text-center">
            <ChatBubbleLeftRightIcon className="h-8 w-8 mx-auto mb-2" />
            <p className="text-2xl font-bold">
              {stats.interviews}
            </p>
            <p>Interviews</p>
          </div>

          <div className="bg-green-600 text-white p-4 rounded-lg text-center">
            <CheckCircleIcon className="h-8 w-8 mx-auto mb-2" />
            <p className="text-2xl font-bold">
              {stats.offers}
            </p>
            <p>Offers</p>
          </div>

          <div className="bg-red-600 text-white p-4 rounded-lg text-center">
            <XCircleIcon className="h-8 w-8 mx-auto mb-2" />
            <p className="text-2xl font-bold">
              {stats.rejected}
            </p>
            <p>Rejected</p>
          </div>

        </div>

        {/* Form */}

        <form
          onSubmit={saveJob}
          className="bg-white rounded-lg shadow p-6 space-y-4"
        >

          <h2 className="text-xl font-semibold">
            {editing ? "Edit Application" : "Add Application"}
          </h2>

          <div className="grid md:grid-cols-2 gap-4">

            <input
              placeholder="Company"
              value={form.company}
              onChange={(e) =>
                setForm({
                  ...form,
                  company: e.target.value,
                })
              }
              className="border p-2 rounded"
            />

            <input
              placeholder="Position"
              value={form.position}
              onChange={(e) =>
                setForm({
                  ...form,
                  position: e.target.value,
                })
              }
              className="border p-2 rounded"
            />

            <input
              placeholder="Job URL (Optional)"
              value={form.url}
              onChange={(e) =>
                setForm({
                  ...form,
                  url: e.target.value,
                })
              }
              className="border p-2 rounded"
            />

            <input
              type="date"
              value={form.date}
              onChange={(e) =>
                setForm({
                  ...form,
                  date: e.target.value,
                })
              }
              className="border p-2 rounded"
            />

            <input
              placeholder="Location"
              value={form.location}
              onChange={(e) =>
                setForm({
                  ...form,
                  location: e.target.value,
                })
              }
              className="border p-2 rounded"
            />

            <input
              placeholder="Salary"
              value={form.salary}
              onChange={(e) =>
                setForm({
                  ...form,
                  salary: e.target.value,
                })
              }
              className="border p-2 rounded"
            />

            <select
              value={form.source}
              onChange={(e) =>
                setForm({
                  ...form,
                  source: e.target.value,
                })
              }
              className="border p-2 rounded"
            >
              <option>LinkedIn</option>
              <option>Indeed</option>
              <option>Company Website</option>
              <option>Referral</option>
              <option>Glassdoor</option>
              <option>Other</option>
            </select>

            <select
              value={form.status}
              onChange={(e) =>
                setForm({
                  ...form,
                  status: e.target.value,
                })
              }
              className="border p-2 rounded"
            >
              <option>Applied</option>
              <option>Interview</option>
              <option>Final Round</option>
              <option>Offer</option>
              <option>Rejected</option>
            </select>

          </div>

          <textarea
            placeholder="Notes"
            value={form.notes}
            onChange={(e) =>
              setForm({
                ...form,
                notes: e.target.value,
              })
            }
            className="border p-2 rounded w-full"
            rows={4}
          />

          <div className="flex gap-2">

            <button
              type="submit"
              className="bg-blue-600 text-white px-4 py-2 rounded"
            >
              {editing ? "Update" : "Add"}
            </button>

            <button
              type="button"
              onClick={resetForm}
              className="bg-gray-500 text-white px-4 py-2 rounded"
            >
              Clear
            </button>

          </div>

        </form>

        {/* Search */}

        <div className="flex flex-col md:flex-row gap-2">

          <input
            placeholder="Search company or position..."
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
            className="border p-2 rounded flex-grow"
          />

          <select
            value={filter}
            onChange={(e) =>
              setFilter(e.target.value)
            }
            className="border p-2 rounded"
          >
            <option value="">All</option>
            <option>Applied</option>
            <option>Interview</option>
            <option>Final Round</option>
            <option>Offer</option>
            <option>Rejected</option>
          </select>

          <button
            onClick={exportCSV}
            className="bg-gray-700 text-white px-4 py-2 rounded"
          >
            Export CSV
          </button>

        </div>
        {/* Applications Table */}
<div className="bg-white rounded-lg shadow overflow-hidden">
  <table className="w-full">
    <thead className="bg-gray-100">
      <tr>
        <th className="p-3 text-left">Company</th>
        <th className="p-3 text-left">Position</th>
        <th className="p-3 text-left">Location</th>
        <th className="p-3 text-left">Status</th>
        <th className="p-3 text-left">Applied</th>
        <th className="p-3 text-left">Actions</th>
      </tr>
    </thead>

    <tbody>
      {filtered.map((app) => (
        <tr key={app.id} className="border-t hover:bg-gray-50">
          <td className="p-3 font-medium">{app.company}</td>
          <td className="p-3">{app.position}</td>
          <td className="p-3">{app.location}</td>
          <td className="p-3">
            <span className="px-2 py-1 rounded bg-blue-100 text-blue-700 text-sm">
              {app.status}
            </span>
          </td>
          <td className="p-3">{app.date}</td>

          <td className="p-3 flex gap-2">
            <button
              onClick={() => editJob(app)}
              className="bg-yellow-500 text-white px-3 py-1 rounded"
            >
              Edit
            </button>

            <button
              onClick={() => deleteJob(app.id)}
              className="bg-red-500 text-white px-3 py-1 rounded"
            >
              Delete
            </button>

            {app.url && (
              <a
                href={app.url}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-blue-600 text-white px-3 py-1 rounded"
              >
                Open
              </a>
            )}
          </td>
        </tr>
      ))}
    </tbody>
  </table>
</div>

</main>

<footer className="text-center py-6 text-gray-500 border-t mt-8">
  <p>
    Built for{" "}
    <a
      href="https://digitalheroesco.com"
      target="_blank"
      rel="noopener noreferrer"
      className="text-blue-600"
    >
      Digital Heroes
    </a>
  </p>

  <p className="mt-2">
    Developer: GOKUL P
  </p>

  <p>
    gokulp0824@gmail.com
  </p>
</footer>

</div>
);
}                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    