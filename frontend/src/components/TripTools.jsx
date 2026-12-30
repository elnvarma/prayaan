import { useEffect, useMemo, useState } from "react";

const buildDefaultChecklist = (travelStyle = "", duration = 1) => {
  const style = travelStyle.toLowerCase();
  const base = [
    { id: "id-proof", category: "Documents", label: "Govt ID / Passport & Visa copies" },
    { id: "tickets", category: "Documents", label: "Booking confirmations (offline PDF)" },
    { id: "cards-cash", category: "Documents", label: "Debit/Credit cards & emergency cash" },
    { id: "clothes", category: "Clothing", label: `Outfits for ${Math.max(1, duration)} day(s) + extra pair` },
    { id: "sleepwear", category: "Clothing", label: "Comfortable sleepwear & innerwear" },
    { id: "footwear", category: "Clothing", label: "Comfortable walking shoes / sandals" },
    { id: "charger", category: "Tech", label: "Phone charger & power bank" },
    { id: "earphones", category: "Tech", label: "Earphones / travel adapter" },
    { id: "toiletries", category: "Essentials", label: "Toothbrush, toiletries & sunscreen" },
    { id: "meds", category: "Essentials", label: "Personal medicines & basic first-aid" },
    { id: "bottle", category: "Essentials", label: "Reusable water bottle" },
  ];

  if (style.includes("adventure") || style.includes("nature")) {
    base.push(
      { id: "trek-shoes", category: "Adventure", label: "Grip shoes / hiking socks" },
      { id: "rain-jacket", category: "Adventure", label: "Light windcheater / rain jacket" },
      { id: "insect", category: "Adventure", label: "Insect repellent & flashlight" }
    );
  }
  if (style.includes("relax")) {
    base.push(
      { id: "sunglasses", category: "Leisure", label: "Sunglasses, hat & swimwear" },
      { id: "flipflops", category: "Leisure", label: "Flip-flops / beach towel" }
    );
  }
  if (style.includes("spiritual")) {
    base.push(
      { id: "traditional", category: "Temple Etiquette", label: "Modest / traditional attire" },
      { id: "socks", category: "Temple Etiquette", label: "Extra socks for warm temple floors" }
    );
  }
  return base;
};

const computeSettlements = (people, expenses) => {
  const validPeople = people.map((p) => p.trim()).filter(Boolean);
  if (validPeople.length === 0 || expenses.length === 0) {
    return { total: 0, share: 0, transfers: [] };
  }

  const paidBy = Object.fromEntries(validPeople.map((p) => [p, 0]));
  let total = 0;

  for (const exp of expenses) {
    const amt = Number(exp.amount) || 0;
    if (amt <= 0) continue;
    total += amt;
    if (Object.prototype.hasOwnProperty.call(paidBy, exp.payer)) {
      paidBy[exp.payer] += amt;
    } else {
      paidBy[validPeople[0]] += amt;
    }
  }

  const share = total / validPeople.length;
  const creditors = [];
  const debtors = [];

  for (const person of validPeople) {
    const diff = paidBy[person] - share;
    if (diff > 0.5) creditors.push({ name: person, amount: diff });
    else if (diff < -0.5) debtors.push({ name: person, amount: -diff });
  }

  const transfers = [];
  let i = 0;
  let j = 0;
  while (i < debtors.length && j < creditors.length) {
    const settle = Math.min(debtors[i].amount, creditors[j].amount);
    if (settle > 0.5) {
      transfers.push({
        from: debtors[i].name,
        to: creditors[j].name,
        amount: Math.round(settle),
      });
    }
    debtors[i].amount -= settle;
    creditors[j].amount -= settle;
    if (debtors[i].amount <= 0.5) i += 1;
    if (creditors[j].amount <= 0.5) j += 1;
  }

  return { total: Math.round(total), share: Math.round(share), transfers };
};

function TripTools({ tripKey, travelStyle, duration, travellersCount }) {
  const [activeTab, setActiveTab] = useState("packing");

  // Packing checklist persisted per trip
  const storageKeyPack = `lokhvihar-pack-${tripKey}`;
  const defaultItems = useMemo(
    () => buildDefaultChecklist(travelStyle, duration),
    [travelStyle, duration]
  );

  const [packState, setPackState] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKeyPack) || "null");
      if (saved && Array.isArray(saved.checked) && Array.isArray(saved.custom)) {
        return saved;
      }
    } catch {
      /* ignore */
    }
    return { checked: [], custom: [] };
  });
  const [newItemText, setNewItemText] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(storageKeyPack, JSON.stringify(packState));
    } catch {
      /* ignore */
    }
  }, [storageKeyPack, packState]);

  const allItems = [...defaultItems, ...packState.custom];
  const checkedCount = allItems.filter((item) => packState.checked.includes(item.id)).length;

  const toggleItem = (id) => {
    setPackState((prev) => ({
      ...prev,
      checked: prev.checked.includes(id)
        ? prev.checked.filter((item) => item !== id)
        : [...prev.checked, id],
    }));
  };

  const addCustomItem = (event) => {
    event.preventDefault();
    const label = newItemText.trim();
    if (!label) return;
    setPackState((prev) => ({
      ...prev,
      custom: [
        ...prev.custom,
        { id: `custom-${Date.now()}`, category: "Custom", label },
      ],
    }));
    setNewItemText("");
  };

  // Expense splitter persisted per trip
  const storageKeySplit = `lokhvihar-split-${tripKey}`;
  const initialPeople = useMemo(() => {
    const count = Math.min(Math.max(Number(travellersCount) || 2, 2), 6);
    return Array.from({ length: count }, (_, idx) => `Traveller ${idx + 1}`);
  }, [travellersCount]);

  const [splitState, setSplitState] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKeySplit) || "null");
      if (saved && Array.isArray(saved.people) && Array.isArray(saved.expenses)) {
        return saved;
      }
    } catch {
      /* ignore */
    }
    return { people: initialPeople, expenses: [] };
  });

  const [newPerson, setNewPerson] = useState("");
  const [expDesc, setExpDesc] = useState("");
  const [expAmount, setExpAmount] = useState("");
  const [expPayer, setExpPayer] = useState(splitState.people[0] || "");

  useEffect(() => {
    try {
      localStorage.setItem(storageKeySplit, JSON.stringify(splitState));
    } catch {
      /* ignore */
    }
  }, [storageKeySplit, splitState]);

  const addPerson = () => {
    const name = newPerson.trim();
    if (!name || splitState.people.includes(name)) return;
    setSplitState((prev) => ({ ...prev, people: [...prev.people, name] }));
    if (!expPayer) setExpPayer(name);
    setNewPerson("");
  };

  const removePerson = (name) => {
    if (splitState.people.length <= 1) return;
    setSplitState((prev) => ({
      people: prev.people.filter((p) => p !== name),
      expenses: prev.expenses.filter((e) => e.payer !== name),
    }));
  };

  const addExpense = (event) => {
    event.preventDefault();
    const amount = Number(expAmount);
    if (!expDesc.trim() || !amount || amount <= 0) return;
    const payer = splitState.people.includes(expPayer)
      ? expPayer
      : splitState.people[0];
    setSplitState((prev) => ({
      ...prev,
      expenses: [
        ...prev.expenses,
        { id: `exp-${Date.now()}`, desc: expDesc.trim(), amount, payer },
      ],
    }));
    setExpDesc("");
    setExpAmount("");
  };

  const removeExpense = (id) => {
    setSplitState((prev) => ({
      ...prev,
      expenses: prev.expenses.filter((e) => e.id !== id),
    }));
  };

  const summary = useMemo(
    () => computeSettlements(splitState.people, splitState.expenses),
    [splitState]
  );

  return (
    <div className="trip-tools-card no-print">
      <div className="trip-tools-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "packing"}
          className={activeTab === "packing" ? "active" : ""}
          onClick={() => setActiveTab("packing")}
        >
          🎒 Packing Checklist ({checkedCount}/{allItems.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "splitter"}
          className={activeTab === "splitter" ? "active" : ""}
          onClick={() => setActiveTab("splitter")}
        >
          💸 Group Expense Splitter
        </button>
      </div>

      {activeTab === "packing" && (
        <div className="trip-tools-body">
          <div className="pack-progress-bar">
            <div
              className="pack-progress-fill"
              style={{
                width: `${allItems.length ? Math.round((checkedCount / allItems.length) * 100) : 0}%`,
              }}
            />
          </div>

          <ul className="pack-list">
            {allItems.map((item) => {
              const checked = packState.checked.includes(item.id);
              return (
                <li key={item.id} className={checked ? "checked" : ""}>
                  <label>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleItem(item.id)}
                    />
                    <span>{item.label}</span>
                  </label>
                  <small>{item.category}</small>
                </li>
              );
            })}
          </ul>

          <form className="pack-add-form" onSubmit={addCustomItem}>
            <input
              type="text"
              placeholder="Add custom item (e.g. Camera, Snacks)..."
              value={newItemText}
              onChange={(e) => setNewItemText(e.target.value)}
            />
            <button type="submit">Add</button>
          </form>
        </div>
      )}

      {activeTab === "splitter" && (
        <div className="trip-tools-body">
          <div className="split-people-row">
            {splitState.people.map((person) => (
              <span className="split-person-chip" key={person}>
                {person}
                {splitState.people.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removePerson(person)}
                    aria-label={`Remove ${person}`}
                  >
                    ×
                  </button>
                )}
              </span>
            ))}
          </div>

          <div className="split-add-person">
            <input
              type="text"
              placeholder="Add friend name..."
              value={newPerson}
              onChange={(e) => setNewPerson(e.target.value)}
            />
            <button type="button" onClick={addPerson}>
              + Person
            </button>
          </div>

          <form className="split-expense-form" onSubmit={addExpense}>
            <input
              type="text"
              placeholder="Expense (e.g. Hotel, Dinner)"
              value={expDesc}
              onChange={(e) => setExpDesc(e.target.value)}
              required
            />
            <input
              type="number"
              min="1"
              placeholder="Amount (₹)"
              value={expAmount}
              onChange={(e) => setExpAmount(e.target.value)}
              required
            />
            <select
              value={splitState.people.includes(expPayer) ? expPayer : splitState.people[0] || ""}
              onChange={(e) => setExpPayer(e.target.value)}
            >
              {splitState.people.map((person) => (
                <option key={person} value={person}>
                  Paid by {person}
                </option>
              ))}
            </select>
            <button type="submit">Add</button>
          </form>

          {splitState.expenses.length > 0 && (
            <>
              <div className="split-expense-list">
                {splitState.expenses.map((exp) => (
                  <div className="split-expense-item" key={exp.id}>
                    <div>
                      <strong>{exp.desc}</strong>
                      <small>Paid by {exp.payer}</small>
                    </div>
                    <div className="split-expense-right">
                      <strong>₹{Math.round(exp.amount).toLocaleString("en-IN")}</strong>
                      <button
                        type="button"
                        onClick={() => removeExpense(exp.id)}
                        aria-label="Delete expense"
                      >
                        ×
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="split-summary">
                <div>
                  <span>Total Spent</span>
                  <strong>₹{summary.total.toLocaleString("en-IN")}</strong>
                </div>
                <div>
                  <span>Per Person</span>
                  <strong>₹{summary.share.toLocaleString("en-IN")}</strong>
                </div>
              </div>

              {summary.transfers.length > 0 && (
                <div className="split-transfers">
                  <h4>Who Pays Whom</h4>
                  {summary.transfers.map((tr, idx) => (
                    <p key={idx}>
                      <strong>{tr.from}</strong> → <strong>{tr.to}</strong>:{" "}
                      <span>₹{tr.amount.toLocaleString("en-IN")}</span>
                    </p>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default TripTools;
