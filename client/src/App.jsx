import React, { useEffect, useMemo, useState } from "react";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:4000/api";

const YEARS = Array.from({ length: 41 }, (_, i) => 2026 + i);
const MONTHS = [
  { value: 1, label: "January" },
  { value: 2, label: "February" },
  { value: 3, label: "March" },
  { value: 4, label: "April" },
  { value: 5, label: "May" },
  { value: 6, label: "June" },
  { value: 7, label: "July" },
  { value: 8, label: "August" },
  { value: 9, label: "September" },
  { value: 10, label: "October" },
  { value: 11, label: "November" },
  { value: 12, label: "December" },
];

function formatDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatDateString(year, month, day) {
  const monthStr = String(month).padStart(2, '0');
  const dayStr = String(day).padStart(2, '0');
  return `${year}-${monthStr}-${dayStr}`;
}

// UI date format: DDMMYYYY (no separators)
function toDisplayDDMMYYYY(yyyyMmDd) {
  if (!yyyyMmDd) return "";
  // accept Date object or YYYY-MM-DD string
  if (typeof yyyyMmDd !== "string") {
    try {
      const dt = new Date(yyyyMmDd);
      return `${String(dt.getDate()).padStart(2, '0')}${String(dt.getMonth()+1).padStart(2,'0')}${dt.getFullYear()}`;
    } catch (e) {
      return "";
    }
  }
  // YYYY-MM-DD or ISO
  if (/^\d{4}-\d{2}-\d{2}/.test(yyyyMmDd)) {
    const [y, m, d] = yyyyMmDd.slice(0, 10).split('-');
    return `${d}${m}${y}`;
  }
  // Fallback: try constructing Date
  const dt = new Date(yyyyMmDd);
  if (!Number.isNaN(dt.getTime())) {
    return `${String(dt.getDate()).padStart(2, '0')}${String(dt.getMonth()+1).padStart(2,'0')}${dt.getFullYear()}`;
  }
  return "";
}

function fromDisplayDDMMYYYY(display) {
  if (!display || typeof display !== 'string') return null;
  const s = display.trim();
  // Expect DDMMYYYY
  if (!/^\d{8}$/.test(s)) return null;
  const dd = s.slice(0,2);
  const mm = s.slice(2,4);
  const yyyy = s.slice(4,8);
  // Basic validation
  const day = Number(dd);
  const month = Number(mm);
  const year = Number(yyyy);
  if (Number.isNaN(day) || Number.isNaN(month) || Number.isNaN(year)) return null;
  if (month < 1 || month > 12) return null;
  if (day < 1 || day > 31) return null;
  // construct YYYY-MM-DD
  return `${year.toString().padStart(4,'0')}-${String(month).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
}

function prettyFromDisplay(display) {
  const server = fromDisplayDDMMYYYY(display);
  if (!server) return display;
  // server is YYYY-MM-DD; convert to human friendly e.g. 24 Jan 2026
  const [y, m, d] = server.split("-");
  const monthNames = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  return `${Number(d)} ${monthNames[Number(m)-1]} ${y}`;
}

function prettyFromServer(yyyyMmDd) {
  if (!yyyyMmDd || typeof yyyyMmDd !== 'string') return yyyyMmDd;
  if (!/^\d{4}-\d{2}-\d{2}/.test(yyyyMmDd)) return yyyyMmDd;
  const [y, m, d] = yyyyMmDd.slice(0,10).split('-');
  const monthNames = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  return `${Number(d)} ${monthNames[Number(m)-1]} ${y}`;
}

function getCalendarWeeks(year, month) {
  const firstOfMonth = new Date(year, month - 1, 1);
  const lastOfMonth = new Date(year, month, 0);

  const startDay = firstOfMonth.getDay();
  const daysInMonth = lastOfMonth.getDate();

  const weeks = [];
  let currentWeek = [];

  for (let i = 0; i < startDay; i++) {
    currentWeek.push(null);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    currentWeek.push(formatDateString(year, month, day));
    if (currentWeek.length === 7) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
  }

  if (currentWeek.length > 0) {
    while (currentWeek.length < 7) {
      currentWeek.push(null);
    }
    weeks.push(currentWeek);
  }

  return weeks;
}

function useDebouncedValue(value, delay) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

async function fetchJSON(url, options) {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || "Request failed");
  }
  return res.json();
}

function YearSelector({ selectedYear, onChange }) {
  return (
    <div className="year-selector">
      <label className="field-label" htmlFor="year">
        Year
      </label>
      <select
        id="year"
        value={selectedYear || ""}
        onChange={(e) => onChange(Number(e.target.value) || null)}
      >
        <option value="">Select year</option>
        {YEARS.map((year) => (
          <option key={year} value={year}>
            {year}
          </option>
        ))}
      </select>
    </div>
  );
}

function MonthSelector({ selectedMonth, onChange }) {
  return (
    <div className="month-selector">
      <label className="field-label" htmlFor="month">
        Month
      </label>
      <select
        id="month"
        value={selectedMonth || ""}
        onChange={(e) => onChange(Number(e.target.value) || null)}
      >
        <option value="">Select month</option>
        {MONTHS.map((m) => (
          <option key={m.value} value={m.value}>
            {m.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function Calendar({
  year,
  month,
  dayTotals,
  onDayClick,
  onCreateExpenseToday,
}) {
  const weeks = useMemo(() => getCalendarWeeks(year, month), [year, month]);

  const totalsByDate = useMemo(() => {
    const map = {};
    for (const d of dayTotals) {
      const raw = d && d.date != null ? d.date : null;
      let dateStr = null;

      if (!raw) continue;

      if (typeof raw === "string") {
        // Plain YYYY-MM-DD -> use as-is
        if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
          dateStr = raw;
        } else if (/^\d{4}-\d{2}-\d{2}T/.test(raw)) {
          // ISO datetime string: use UTC components to avoid timezone shifts
          const dt = new Date(raw);
          dateStr = formatDateString(
            dt.getUTCFullYear(),
            dt.getUTCMonth() + 1,
            dt.getUTCDate()
          );
        } else {
          // Fallback: take first 10 chars (covers 'YYYY-MM-DD hh:mm:ss')
          dateStr = raw.slice(0, 10);
        }
      } else if (raw instanceof Date) {
        // Use UTC date parts so that midnight UTC doesn't shift local date
        dateStr = formatDateString(
          raw.getUTCFullYear(),
          raw.getUTCMonth() + 1,
          raw.getUTCDate()
        );
      } else {
        // Unknown type (e.g. number). Try constructing a Date and use UTC parts.
        const dt = new Date(raw);
        if (!Number.isNaN(dt.getTime())) {
          dateStr = formatDateString(
            dt.getUTCFullYear(),
            dt.getUTCMonth() + 1,
            dt.getUTCDate()
          );
        }
      }

      if (dateStr) map[dateStr] = d.totalAmount;
    }
    return map;
  }, [dayTotals]);

  return (
    <div className="calendar-container">
      <div className="calendar-header-row">
        <h2 className="calendar-title">
          {MONTHS.find((m) => m.value === month)?.label} {year}
        </h2>
        <button
          type="button"
          className="primary-button"
          onClick={() => onCreateExpenseToday(formatDate(new Date()))}
        >
          Create expense
        </button>
      </div>

      <div className="calendar">
        <div className="calendar-row calendar-row--days">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
            <div key={d} className="calendar-cell calendar-cell--dayname">
              {d}
            </div>
          ))}
        </div>
        {weeks.map((week, i) => (
          <div key={i} className="calendar-row">
            {week.map((dateStr, idx) => {
              if (!dateStr) {
                return (
                  <div key={`empty-${i}-${idx}`} className="calendar-cell calendar-cell--empty" />
                );
              }
              // Parse date string manually to avoid timezone issues
              const [yearStr, monthStr, dayStr] = dateStr.split('-');
              const d = parseInt(dayStr, 10);
              const total = totalsByDate[dateStr];
              return (
                <button
                  type="button"
                  key={dateStr}
                  className={
                    "calendar-cell calendar-cell--date" +
                    (total ? " calendar-cell--has-expense" : "")
                  }
                  onClick={() => onDayClick(dateStr)}
                >
                  <div className="calendar-date-number">{d}</div>
                  <div className="calendar-total">
                    {total ? `₹ ${Number(total).toFixed(2)}` : "-"}
                  </div>
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

function ExpenseForm({
  initialDate,
  onCancel,
  onCreated,
  modeLabel = "Create expense",
  expense = null,
}) {
  const [date, setDate] = useState(expense ? expense.date : initialDate);
  const [reason, setReason] = useState(expense ? (expense.reason || "") : "");
  const [category, setCategory] = useState(expense ? (expense.category || "") : "");
  const [amount, setAmount] = useState(expense ? String(expense.amount || "") : "");
  const [description, setDescription] = useState(expense ? (expense.description || "") : "");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [reasonQuery, setReasonQuery] = useState("");
  const [categoryQuery, setCategoryQuery] = useState("");
  const debouncedReason = useDebouncedValue(reasonQuery, 200);
  const debouncedCategory = useDebouncedValue(categoryQuery, 200);
  const [reasonOptions, setReasonOptions] = useState([]);
  const [categoryOptions, setCategoryOptions] = useState([]);

  useEffect(() => {
    // keep form synced if `expense` prop changes
    if (expense) {
      setDate(expense.date);
      setReason(expense.reason || "");
      setCategory(expense.category || "");
      setAmount(String(expense.amount || ""));
      setDescription(expense.description || "");
    }

    if (!debouncedReason) {
      setReasonOptions([]);
      return;
    }
    fetchJSON(`${API_BASE_URL}/meta/reasons?q=${encodeURIComponent(debouncedReason)}`)
      .then((data) => setReasonOptions(data.values || []))
      .catch(() => {});
  }, [debouncedReason]);

  useEffect(() => {
    if (!debouncedCategory) {
      setCategoryOptions([]);
      return;
    }
    fetchJSON(
      `${API_BASE_URL}/meta/categories?q=${encodeURIComponent(
        debouncedCategory
      )}`
    )
      .then((data) => setCategoryOptions(data.values || []))
      .catch(() => {});
  }, [debouncedCategory]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      // `date` is server YYYY-MM-DD (from native date input)
      const serverDate = date;
      if (!serverDate || !/^\d{4}-\d{2}-\d{2}$/.test(serverDate)) {
        setError('Invalid date (expected YYYY-MM-DD)');
        setSubmitting(false);
        return;
      }
      const payload = {
        date: serverDate,
        reason: reason.trim() || null,
        category: category.trim() || null,
        description: description.trim() || null,
        amount: Number(amount),
      };

      let data;
      if (expense && expense.id) {
        data = await fetchJSON(`${API_BASE_URL}/expenses/${expense.id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
      } else {
        data = await fetchJSON(`${API_BASE_URL}/expenses`, {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }
      onCreated(data.expense || data.exp || data);
    } catch (err) {
      setError(err.message || "Failed to create expense");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="expense-form">
      <div className="expense-form-header">
        <h3>{modeLabel}</h3>
        <button
          type="button"
          className="icon-button"
          onClick={onCancel}
          aria-label="Close"
        >
          ×
        </button>
      </div>
      <form onSubmit={handleSubmit}>
        <div className="form-row">
          <label>
            <span>Date</span>
            <input
              type="date"
              value={date || ""}
              onChange={(e) => setDate(e.target.value)}
            />
          </label>
        </div>
        <div className="form-row">
          <label>
            <span>Reason</span>
            <div className="autocomplete-wrapper">
              <input
                type="text"
                value={reason}
                onChange={(e) => {
                  setReason(e.target.value);
                  setReasonQuery(e.target.value);
                }}
                placeholder="e.g. Groceries, Rent"
              />
              {reasonOptions.length > 0 && (
                <div className="autocomplete-list">
                  {reasonOptions.map((opt) => (
                    <button
                      type="button"
                      key={opt}
                      onClick={() => {
                        setReason(opt);
                        setReasonQuery(opt);
                        setReasonOptions([]);
                      }}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </label>
        </div>
        <div className="form-row">
          <label>
            <span>Category</span>
            <div className="autocomplete-wrapper">
              <input
                type="text"
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setCategoryQuery(e.target.value);
                }}
                placeholder="e.g. Food, Travel, Utilities"
              />
              {categoryOptions.length > 0 && (
                <div className="autocomplete-list">
                  {categoryOptions.map((opt) => (
                    <button
                      type="button"
                      key={opt}
                      onClick={() => {
                        setCategory(opt);
                        setCategoryQuery(opt);
                        setCategoryOptions([]);
                      }}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </label>
        </div>
        <div className="form-row">
          <label>
            <span>Amount</span>
            <input
              type="number"
              step="0.01"
              min="0"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </label>
        </div>
        <div className="form-row">
          <label>
            <span>Description</span>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional details"
            />
          </label>
        </div>
        {error && <div className="form-error">{error}</div>}
        <div className="form-actions">
          <button
            type="button"
            className="secondary-button"
            onClick={onCancel}
            disabled={submitting}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="primary-button"
            disabled={submitting}
          >
            {submitting ? "Saving..." : "Save"}
          </button>
        </div>
      </form>
    </div>
  );
}

function CategoryModal({ category, year, month, onClose }) {
  const [reasonBreakdown, setReasonBreakdown] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    
    const url = month
      ? `${API_BASE_URL}/expenses/by-reason?year=${year}&month=${month}&category=${encodeURIComponent(category)}`
      : `${API_BASE_URL}/expenses/by-reason?year=${year}&category=${encodeURIComponent(category)}`;
    
    fetchJSON(url)
      .then((data) => {
        if (!cancelled) setReasonBreakdown(data.reasons || []);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || "Failed to load reason breakdown");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    
    return () => {
      cancelled = true;
    };
  }, [category, year, month]);

  const periodLabel = month
    ? `${MONTHS.find((m) => m.value === month)?.label} ${year}`
    : `${year}`;

  return (
    <div className="modal-backdrop">
      <div className="modal">
        <div className="modal-header">
          <div>
            <h2>Expenses by reason: {category}</h2>
            <div className="muted-text" style={{ marginTop: '4px', fontSize: '0.85rem' }}>
              {periodLabel}
            </div>
          </div>
          <button
            type="button"
            className="icon-button"
            onClick={onClose}
            aria-label="Close"
          >
            ×
          </button>
        </div>

        <div className="modal-body">
          {loading && <div className="muted-text">Loading...</div>}
          {error && <div className="form-error">{error}</div>}
          {!loading && !error && reasonBreakdown.length === 0 && (
            <div className="muted-text">No expenses found for this category.</div>
          )}
          {!loading && !error && reasonBreakdown.length > 0 && (
            <div className="category-chart">
              {reasonBreakdown.map((row) => {
                const amt = Number(row.totalAmount) || 0;
                const maxAmt = Math.max(
                  ...reasonBreakdown.map((r) =>
                    Number(r.totalAmount) || 0
                  )
                );
                const widthPct =
                  maxAmt > 0 ? Math.max(6, (amt / maxAmt) * 100) : 0;
                return (
                  <div
                    key={row.reason}
                    className="category-bar-row"
                  >
                    <div className="category-bar-label">
                      {row.reason}
                    </div>
                    <div className="category-bar-track">
                      <div
                        className="category-bar-fill"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                    <div className="category-bar-amount">
                      ₹ {amt.toFixed(2)}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function DayModal({ date, onClose, onExpenseChange }) {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [creating, setCreating] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);
  const [filterText, setFilterText] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [minAmount, setMinAmount] = useState("");
  const [maxAmount, setMaxAmount] = useState("");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    // `date` is server YYYY-MM-DD
    if (!date) {
      setError('Invalid date format');
      setLoading(false);
      return;
    }
    fetchJSON(`${API_BASE_URL}/expenses/day?date=${encodeURIComponent(date)}`)
      .then((data) => {
        if (!cancelled) setExpenses(data.expenses || []);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || "Failed to load expenses");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [date]);

  const handleCreated = (expense) => {
    setExpenses((prev) => {
      const exists = prev.find((p) => p.id === expense.id);
      if (exists) {
        return prev.map((p) => (p.id === expense.id ? expense : p));
      }
      return [expense, ...prev];
    });
    setCreating(false);
    setEditingExpense(null);
    if (typeof onExpenseChange === 'function') onExpenseChange();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this expense?')) return;
    try {
      await fetchJSON(`${API_BASE_URL}/expenses/${id}`, { method: 'DELETE' });
      setExpenses((prev) => prev.filter((p) => p.id !== id));
      if (typeof onExpenseChange === 'function') onExpenseChange();
    } catch (err) {
      alert('Failed to delete expense: ' + (err.message || err));
    }
  };

  const filteredExpenses = useMemo(() => {
    return expenses.filter((exp) => {
      const textMatch =
        !filterText ||
        (exp.reason || "")
          .toLowerCase()
          .includes(filterText.toLowerCase()) ||
        (exp.description || "")
          .toLowerCase()
          .includes(filterText.toLowerCase());
      const categoryMatch =
        !filterCategory ||
        (exp.category || "")
          .toLowerCase()
          .includes(filterCategory.toLowerCase());
      const amt = Number(exp.amount);
      const minOk =
        !minAmount || (!Number.isNaN(amt) && amt >= Number(minAmount));
      const maxOk =
        !maxAmount || (!Number.isNaN(amt) && amt <= Number(maxAmount));
      return textMatch && categoryMatch && minOk && maxOk;
    });
  }, [expenses, filterText, filterCategory, minAmount, maxAmount]);

  return (
    <div className="modal-backdrop">
      <div className="modal">
        {!creating && (
          <div className="modal-header">
            <div>
              <h2>Expenses on {prettyFromServer(date)}</h2>
            </div>
            <div className="modal-header-actions">
              <button
                type="button"
                className="primary-button"
                onClick={() => { setEditingExpense(null); setCreating(true); }}
              >
                Create expense
              </button>
              <button
                type="button"
                className="icon-button"
                onClick={onClose}
                aria-label="Close"
              >
                ×
              </button>
            </div>
          </div>
        )}

        {creating ? (
          <ExpenseForm
            initialDate={date}
            expense={editingExpense}
            onCancel={() => { setCreating(false); setEditingExpense(null); }}
            onCreated={handleCreated}
            modeLabel={editingExpense ? `Edit expense` : `New expense for ${prettyFromServer(date)}`}
          />
        ) : (
          <div className="modal-body">
            {loading && <div className="muted-text">Loading...</div>}
            {error && <div className="form-error">{error}</div>}
            {!loading && !error && expenses.length === 0 && (
              <div className="muted-text">No expenses yet for this day.</div>
            )}
            {!loading && !error && expenses.length > 0 && (
              <>
                <div className="filters-row">
                  <input
                    type="text"
                    placeholder="Search reason / description"
                    value={filterText}
                    onChange={(e) => setFilterText(e.target.value)}
                  />
                  <input
                    type="text"
                    placeholder="Filter category"
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                  />
                  <input
                    type="number"
                    step="0.01"
                    placeholder="Min ₹"
                    value={minAmount}
                    onChange={(e) => setMinAmount(e.target.value)}
                  />
                  <input
                    type="number"
                    step="0.01"
                    placeholder="Max ₹"
                    value={maxAmount}
                    onChange={(e) => setMaxAmount(e.target.value)}
                  />
                </div>
                <div className="muted-text">
                  Showing {filteredExpenses.length} of {expenses.length} expenses
                </div>
              </>
            )}
            {!loading && !error && filteredExpenses.length > 0 && (
              <ul className="expense-list">
                {filteredExpenses.map((exp) => (
                  <li key={exp.id} className="expense-item">
                    <div className="expense-main">
                      <div className="expense-reason">{exp.reason || "-"}</div>
                      <div className="expense-category">
                        {exp.category || "-"}
                      </div>
                      <div className="expense-amount">
                        ₹ {Number(exp.amount).toFixed(2)}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 8, marginTop: 6, alignItems: 'center' }}>
                      <button
                        type="button"
                        className="icon-button"
                        onClick={() => handleDelete(exp.id)}
                        aria-label="Delete"
                        title="Delete"
                        style={{ marginLeft: 'auto' }}
                      >
                        🗑️
                      </button>
                      {exp.description && (
                        <div className="expense-description-tooltip">
                          {exp.description}
                        </div>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function App() {
  const today = useMemo(() => new Date(), []);
  const [selectedYear, setSelectedYear] = useState(today.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(today.getMonth() + 1);
  const [appliedYear, setAppliedYear] = useState(null);
  const [appliedMonth, setAppliedMonth] = useState(null);
  const [summary, setSummary] = useState([]);
  const [refreshKey, setRefreshKey] = useState(0);
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [summaryError, setSummaryError] = useState("");
  const [activeDay, setActiveDay] = useState(null);
  const [globalCreateDate, setGlobalCreateDate] = useState(null);
  const [categoryBreakdown, setCategoryBreakdown] = useState([]);
  const [monthTotal, setMonthTotal] = useState(0);
  const [yearTotal, setYearTotal] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedCategoryType, setSelectedCategoryType] = useState(null); // 'monthly' or 'yearly'
  const [yearlyCategoryBreakdown, setYearlyCategoryBreakdown] = useState([]);

  const handleApply = () => {
    if (!selectedYear || !selectedMonth) return;
    setAppliedYear(selectedYear);
    setAppliedMonth(selectedMonth);
  };

  useEffect(() => {
    if (!appliedYear || !appliedMonth) return;
    let cancelled = false;
    setLoadingSummary(true);
    setSummaryError("");
    setSelectedCategory(null);
    setSelectedCategoryType(null);
    
    // Fetch summary
    fetchJSON(
      `${API_BASE_URL}/expenses/summary?year=${appliedYear}&month=${appliedMonth}`
    )
      .then((data) => {
        if (!cancelled) setSummary(data.days || []);
      })
      .catch((err) => {
        if (!cancelled)
          setSummaryError(err.message || "Failed to load summary");
      });

    // Fetch category breakdown
    fetchJSON(
      `${API_BASE_URL}/expenses/by-category?year=${appliedYear}&month=${appliedMonth}`
    )
      .then((data) => {
        if (!cancelled) setCategoryBreakdown(data.categories || []);
      })
      .catch(() => {
        if (!cancelled) setCategoryBreakdown([]);
      });

    // Fetch month total
    fetchJSON(
      `${API_BASE_URL}/expenses/month-total?year=${appliedYear}&month=${appliedMonth}`
    )
      .then((data) => {
        if (!cancelled) setMonthTotal(data.total || 0);
      })
      .catch(() => {
        if (!cancelled) setMonthTotal(0);
      });

    // Fetch year total
    fetchJSON(
      `${API_BASE_URL}/expenses/year-total?year=${appliedYear}`
    )
      .then((data) => {
        if (!cancelled) setYearTotal(data.total || 0);
      })
      .catch(() => {
        if (!cancelled) setYearTotal(0);
      });

    // Fetch yearly category breakdown
    fetchJSON(
      `${API_BASE_URL}/expenses/by-category-yearly?year=${appliedYear}`
    )
      .then((data) => {
        if (!cancelled) setYearlyCategoryBreakdown(data.categories || []);
      })
      .catch(() => {
        if (!cancelled) setYearlyCategoryBreakdown([]);
      })
      .finally(() => {
        if (!cancelled) setLoadingSummary(false);
      });
    
    return () => {
      cancelled = true;
    };
  }, [appliedYear, appliedMonth, refreshKey]);


  const handleGlobalCreated = () => {
    setGlobalCreateDate(null);
    setRefreshKey((k) => k + 1);
  };

  const showCalendar = appliedYear && appliedMonth;

  return (
    <div className="app-root">
      <header className="app-header">
        <h1>Expense Analysis</h1>
        <p className="subtitle">
          Visualise your monthly spending with an interactive calendar.
        </p>
      </header>

      <main className="app-main">
        <section className="controls-card">
          <div className="controls-row">
            <YearSelector
              selectedYear={selectedYear}
              onChange={setSelectedYear}
            />
            <MonthSelector
              selectedMonth={selectedMonth}
              onChange={setSelectedMonth}
            />
            <button
              type="button"
              className="primary-button controls-submit"
              onClick={handleApply}
            >
              Show month
            </button>
          </div>
        </section>

        {showCalendar && (
          <>
            <section className="totals-section">
              <div className="totals-container">
                <div className="total-card">
                  <div className="total-label">Monthly Total</div>
                  <div className="total-value">₹ {monthTotal.toFixed(2)}</div>
                </div>
                <div className="total-card">
                  <div className="total-label">Yearly Total</div>
                  <div className="total-value">₹ {yearTotal.toFixed(2)}</div>
                </div>
              </div>
            </section>

            <section className="calendar-section">
              {loadingSummary && (
                <div className="muted-text">Loading monthly summary…</div>
              )}
              {summaryError && (
                <div className="form-error">{summaryError}</div>
              )}
                      <Calendar
                        year={appliedYear}
                        month={appliedMonth}
                        dayTotals={summary}
                        onDayClick={setActiveDay}
                        onCreateExpenseToday={(displayDate) =>
                          setGlobalCreateDate(displayDate)
                        }
                      />
            </section>

            <section className="charts-section">
              <h2 className="section-title">Spending by category (Monthly)</h2>
              {categoryBreakdown.length === 0 ? (
                <div className="muted-text">
                  No expenses yet for this month.
                </div>
              ) : (
                <div className="category-chart">
                  {categoryBreakdown.map((row) => {
                    const amt = Number(row.totalAmount) || 0;
                    const maxAmt = Math.max(
                      ...categoryBreakdown.map((r) =>
                        Number(r.totalAmount) || 0
                      )
                    );
                    const widthPct =
                      maxAmt > 0 ? Math.max(6, (amt / maxAmt) * 100) : 0;
                    return (
                      <div
                        key={row.category}
                        className="category-bar-row"
                        onClick={() => {
                          setSelectedCategory(row.category);
                          setSelectedCategoryType('monthly');
                        }}
                        style={{ cursor: 'pointer' }}
                      >
                        <div className="category-bar-label">
                          {row.category}
                        </div>
                        <div className="category-bar-track">
                          <div
                            className="category-bar-fill"
                            style={{ width: `${widthPct}%` }}
                          />
                        </div>
                        <div className="category-bar-amount">
                          ₹ {amt.toFixed(2)}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            <section className="charts-section">
              <h2 className="section-title">Spending by category (Yearly)</h2>
              {yearlyCategoryBreakdown.length === 0 ? (
                <div className="muted-text">
                  No expenses yet for this year.
                </div>
              ) : (
                <div className="category-chart">
                  {yearlyCategoryBreakdown.map((row) => {
                    const amt = Number(row.totalAmount) || 0;
                    const maxAmt = Math.max(
                      ...yearlyCategoryBreakdown.map((r) =>
                        Number(r.totalAmount) || 0
                      )
                    );
                    const widthPct =
                      maxAmt > 0 ? Math.max(6, (amt / maxAmt) * 100) : 0;
                    return (
                      <div
                        key={row.category}
                        className="category-bar-row"
                        onClick={() => {
                          setSelectedCategory(row.category);
                          setSelectedCategoryType('yearly');
                        }}
                        style={{ cursor: 'pointer' }}
                      >
                        <div className="category-bar-label">
                          {row.category}
                        </div>
                        <div className="category-bar-track">
                          <div
                            className="category-bar-fill"
                            style={{ width: `${widthPct}%` }}
                          />
                        </div>
                        <div className="category-bar-amount">
                          ₹ {amt.toFixed(2)}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </>
        )}
      </main>

      {activeDay && (
        <DayModal date={activeDay} onClose={() => setActiveDay(null)} onExpenseChange={() => setRefreshKey(k => k + 1)} />
      )}

      {selectedCategory && selectedCategoryType && (
        <CategoryModal
          category={selectedCategory}
          year={appliedYear}
          month={selectedCategoryType === 'monthly' ? appliedMonth : null}
          onClose={() => {
            setSelectedCategory(null);
            setSelectedCategoryType(null);
          }}
        />
      )}

      {globalCreateDate && (
        <div className="modal-backdrop">
          <div className="modal">
            <ExpenseForm
              initialDate={globalCreateDate}
              onCancel={() => setGlobalCreateDate(null)}
              onCreated={handleGlobalCreated}
              modeLabel={`New expense for ${globalCreateDate}`}
            />
          </div>
        </div>
      )}
    </div>
  );
}


