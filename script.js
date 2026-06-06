const CUSTOMER_REGISTRY = {
  "jhon smith": { campaign: "banking", credentialLabel: "Last 4 digits of debit card", credential: "4567" },
  "peter green": { campaign: "banking", credentialLabel: "Last 4 digits of debit card", credential: "1234" },
  "sarah henson": { campaign: "telecommunications", credentialLabel: "IMEI", credential: "1234567890" },
  "maya pierce": { campaign: "telecommunications", credentialLabel: "IMEI", credential: "0987654321" },
  "brad nolan": { campaign: "sales", credentialLabel: "Date of birth", credential: "04/02/1997" },
  "mathew mcclure": { campaign: "sales", credentialLabel: "Date of birth", credential: "01/01/2002" }
};

const CAMPAIGNS = {
  banking: {
    title: "Finances Core System",
    subtitle: "Accounts ledger / card servicing",
    badge: "Banking",
    badgeClass: "badge banking",
    clients: ["jhon smith", "peter green"]
  },
  telecommunications: {
    title: "Carrier Provisioning CRM",
    subtitle: "Billing nodes, lines, and devices",
    badge: "Telecom",
    badgeClass: "badge telecom",
    clients: ["sarah henson", "maya pierce"]
  },
  sales: {
    title: "Retail OMS Terminal",
    subtitle: "Order fulfillment and warranty flows",
    badge: "Sales",
    badgeClass: "badge sales",
    clients: ["brad nolan", "mathew mcclure"]
  }
};

const SCENARIOS = {
  "jhon smith": {
    kind: "banking",
    render() {
      const rows = [
        ["May 28, 2026","Home Depot #0294","$240.00","A8110","Card Present","Posted","neutral"],
        ["May 28, 2026","Whole Foods Market","$84.10","B0031","Card Present","Posted","neutral"],
        ["May 29, 2026","Home Depot #0294","$240.00","A8110","Card Present","Posted","neutral"],
        ["May 29, 2026","Home Depot #0294","$240.00","A8110","Card Present","Posted","neutral"],
        ["May 29, 2026","Shell Oil Station","$32.50","D5519","Card Present","Posted","neutral"],
        ["May 29, 2026","Target","$77.00","E1201","Card Present","Posted","neutral"],
        ["May 30, 2026","Netflix","$19.99","C9104","Online","Posted","neutral"],
        ["May 30, 2026","Starbucks","$12.50","F7722","Card Present","Posted","neutral"],
        ["May 30, 2026","Amazon Marketplace","$45.99","G6637","Online","Posted","neutral"],
        ["May 30, 2026","Walgreens","$18.24","H1408","Card Present","Posted","neutral"]
      ];

      return `
        <div class="scenario">
          <div class="scenario-lead">
            <span class="eyebrow">Duplicate transaction review</span>
            
            <p>Review the ledger carefully. The correct pair has the same merchant, amount, posting date, and authorization code. Only one pair matches all four values.</p>
          </div>

          <div class="tabbar" data-tabs="jhon">
            <button class="active" data-tab="ledger">Ledger</button>
            <button data-tab="notes">Customer notes</button>
            <button data-tab="audit">Audit log</button>
          </div>

          <div data-view="ledger">
            <div class="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Posting date</th>
                    <th>Merchant</th>
                    <th>Amount</th>
                    <th>Auth code</th>
                    <th>Channel</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  ${rows.map((row, i) => `
                    <tr class="selectable ${row[6] === 'neutral' ? 'duplicate-candidate' : ''}" data-row="jhon-${i}">
                      <td>${row[0]}</td>
                      <td>${row[1]}</td>
                      <td>${row[2]}</td>
                      <td class="mono">${row[3]}</td>
                      <td>${row[4]}</td>
                      <td><span class="row-tag ${row[6]}">${row[5]}</span></td>
                    </tr>
                  `).join("")}
                </tbody>
              </table>
            </div>

            <div class="notice" id="jhon-action-panel">
              <strong>Selected record:</strong>
              <div class="note">Choose the duplicated transaction pair and then process the refund.</div>
              <div class="form-actions" style="margin-top:.75rem">
                <button class="primary" id="jhon-refund-btn" disabled>Process refund</button>
                <button class="ghost" id="jhon-clear-btn">Clear selection</button>
              </div>
            </div>
          </div>

          <div data-view="notes" class="hidden">
            <div class="note-grid">
              <div class="notice">
                <strong>Customer statement</strong>
                <p>The customer called because two card-present transactions were posted after a weekend trip. One of them is legitimate and one is a duplicate authorization.</p>
              </div>
              <div class="notice">
                <strong>Internal guidance</strong>
                <p>Compare the ledger fields exactly. Merchants that appear twice are not always duplicates if the authorization codes differ.</p>
              </div>
            </div>
          </div>

          <div data-view="audit" class="hidden stack-gap">
            <div class="notice">
              <strong>Audit rules</strong>
              <p>Do not rely on merchant name alone. Confirm the full transaction fingerprint before issuing a refund.</p>
            </div>
          </div>
        </div>
      `;
    },
    bind() {
      const rows = [...document.querySelectorAll('[data-row^="jhon-"]')];
      const refundBtn = document.getElementById("jhon-refund-btn");
      const clearBtn = document.getElementById("jhon-clear-btn");
      let selected = [];

      rows.forEach(row => {
        row.addEventListener("click", () => {
          selectRow(row);
          if (selected.length < 2) selected.push(row);
          selected = [...new Set(selected)];
          if (selected.length > 2) selected = selected.slice(-2);
          rows.forEach(r => r.classList.toggle("selected", selected.includes(r)));
          refundBtn.disabled = selected.length !== 2 || !bothMatch(selected);
          if (refundBtn.disabled) {
            state.selectedPair = null;
          } else {
            state.selectedPair = selected.map(r => r.dataset.row);
          }
        });
      });

      clearBtn.addEventListener("click", () => {
        selected = [];
        rows.forEach(r => r.classList.remove("selected"));
        refundBtn.disabled = true;
        state.selectedPair = null;
      });

      refundBtn.addEventListener("click", () => {
        finalizeScenario(true, "Refund processed after verifying the duplicate pair.");
      });

      function bothMatch(sel) {
        if (sel.length !== 2) return false;
        const ids = sel.map(r => r.dataset.row);
        return ids.includes("jhon-2") && ids.includes("jhon-3");
      }
    }
  },

  "peter green": {
    kind: "banking",
    render() {
      return `
        <div class="scenario">
          <div class="scenario-lead">
            <span class="eyebrow">Lost card workflow</span>
            
            
          </div>

          <div class="split">
            <div class="stack-gap">
              <div class="notice">
                <strong>Account snapshot</strong>
                <p>Card status is currently active. </p>
              </div>

              <div class="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Card</th>
                      <th>Status</th>
                      <th>Holder</th>
                      <th>Expiry</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td class="mono">**** **** **** 1234</td>
                      <td><span id="peter-status" class="row-tag good">Active</span></td>
                      <td>Peter Green</td>
                      <td>12/30</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div class="stack-gap">
              <div class="notice">
                <strong>Action panel</strong>
                <p>Pick the correct account action. Wrong clicks are recorded and can end the scenario early.</p>
              </div>

              <div class="form-grid">
                <button class="ghost action-wrong" data-penalty="peter">Freeze card</button>
                <button class="ghost action-wrong" data-penalty="peter">Change PIN</button>
                <button class="ghost action-wrong" data-penalty="peter">Increase limit</button>
                <button class="primary" id="peter-deactivate-btn">Deactivate card</button>
                <button class="ghost" id="peter-replace-btn" disabled>Issue replacement</button>
              </div>
            </div>
          </div>
        </div>
      `;
    },
    bind() {
      const deactivateBtn = document.getElementById("peter-deactivate-btn");
      const replaceBtn = document.getElementById("peter-replace-btn");
      const status = document.getElementById("peter-status");

      document.querySelectorAll('[data-penalty="peter"]').forEach(btn => {
        btn.addEventListener("click", () => registerWrongAction("Wrong servicing path selected."));
      });

      deactivateBtn.addEventListener("click", () => {
        status.textContent = "Deactivated";
        status.className = "row-tag warn";
        replaceBtn.disabled = false;
        deactivateBtn.disabled = true;
        deactivateBtn.textContent = "Card deactivated";
      });

      replaceBtn.addEventListener("click", () => {
        if (replaceBtn.disabled) return;
        finalizeScenario(true, "Replacement issued after card deactivation.");
      });
    }
  },

  "sarah henson": {
    kind: "telecommunications",
    render() {
      return `
        <div class="scenario">
          <div class="scenario-lead">
            <span class="eyebrow">Billing dispute</span>
           
          </div>

          <div class="tabbar" data-tabs="sarah">
            <button class="active" data-tab="current">Current bill</button>
            <button data-tab="previous">Previous bill</button>
            <button data-tab="usage">Usage details</button>
            <button data-tab="notes">Audit notes</button>
          </div>

          <div data-view="current">
            <div class="split">
              <div class="notice">
                <strong>May 2026 statement</strong>
                <p>Total due: $85.00</p>
                <div class="table-wrap" style="margin-top:.85rem">
                  <table style="min-width:100%">
                    <thead>
                      <tr><th>Charge</th><th>Amount</th><th>Category</th></tr>
                    </thead>
                    <tbody>
                      <tr><td>Base subscription</td><td>$45.00</td><td>Recurring</td></tr>
                      <tr><td>Taxes & fees</td><td>$5.00</td><td>Recurring</td></tr>
                      <tr class="selectable" data-sarah-line="roaming"><td>International roaming usage</td><td>$35.00</td><td><span class="row-tag warn">Review</span></td></tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div class="notice">
                <strong>Resolution tools</strong>
                <p>Identify the line item that explains the increase, then document the reason in the explanation panel.</p>
                <button class="primary" id="sarah-explain-btn" disabled style="margin-top:.9rem">Document billing explanation</button>
              </div>
            </div>
          </div>

          <div data-view="previous" class="hidden">
            <div class="notice">
              <strong>April 2026 statement</strong>
              <p>Total due: $50.00</p>
              <div class="table-wrap" style="margin-top:.85rem">
                <table style="min-width:100%">
                  <thead>
                    <tr><th>Charge</th><th>Amount</th><th>Category</th></tr>
                  </thead>
                  <tbody>
                    <tr><td>Base subscription</td><td>$45.00</td><td>Recurring</td></tr>
                    <tr><td>Taxes & fees</td><td>$5.00</td><td>Recurring</td></tr>
                    <tr><td>Roaming usage</td><td>$0.00</td><td><span class="row-tag neutral">None</span></td></tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div data-view="usage" class="hidden stack-gap">
            <div class="notice">
              <strong>Usage detail</strong>
              <p>70 minutes of international calls were routed through roaming zone B during the trip. That produces the $35.00 increase.</p>
            </div>
            <div class="notice">
              <strong>Disposition</strong>
              <p>Explain the roaming charge and close the dispute after the customer understands the invoice variance.</p>
            </div>
          </div>

          <div data-view="notes" class="hidden stack-gap">
            <div class="notice">
              <strong>Customer notes</strong>
              <p>The caller travelled during the billing cycle. The base plan did not change, and the difference is usage-related.</p>
            </div>
            <div class="notice">
              <strong>Internal guidance</strong>
              <p>Agents should avoid describing the increase as a plan change. It is a roaming event.</p>
            </div>
          </div>

          <div id="sarah-panel" class="alert hidden">Roaming usage confirmed. Document the explanation and close the ticket.</div>
        </div>
      `;
    },
    bind() {
      const row = document.querySelector('[data-sarah-line="roaming"]');
      const btn = document.getElementById("sarah-explain-btn");
      const panel = document.getElementById("sarah-panel");

      row.addEventListener("click", () => {
        row.classList.add("selected");
        btn.disabled = false;
      });

      btn.addEventListener("click", () => {
        panel.classList.remove("hidden");
        finalizeScenario(true, "Roaming variance explained correctly.");
      });
    }
  },

  "maya pierce": {
    kind: "telecommunications",
    render() {
      const devices = [
        { id: "motorola", name: "Moto Edge", price: "$399.00", badge: "Budget", note: "Entry tier" },
        { id: "pixel", name: "Pixel 9", price: "$799.00", badge: "Balanced", note: "Android mid-premium" },
        { id: "galaxy", name: "Galaxy S25", price: "$999.00", badge: "Premium", note: "Flagship Android" },
        { id: "iphone", name: "iPhone 15 Pro Max", price: "$1,199.00", badge: "Premium+", note: "Preferred device" },
        { id: "iphone15", name: "iPhone 15", price: "$899.00", badge: "Standard", note: "Not the premium tier" },
        { id: "flip", name: "Z Flip", price: "$1,049.00", badge: "Style", note: "Foldable option" }
      ];

      return `
        <div class="scenario">
          <div class="scenario-lead">
            <span class="eyebrow">Device upgrade</span>
            <h3>Customer wants the premium tier device and a term plan.</h3>
            <p>The choice is hidden among multiple devices. Read the catalog cards carefully. Only one device matches the customer’s upgrade preference.</p>
          </div>

          <div class="note-grid">
            <div class="notice">
              <strong>Customer note</strong>
              <p>The customer asked for the highest-tier device in the premium catalog, not the cheapest monthly option.</p>
            </div>
            <div class="notice">
              <strong>Order instructions</strong>
              <p>Select a device, choose a contract term, then submit the purchase order.</p>
            </div>
          </div>

          <div class="device-grid" id="maya-device-grid">
            ${devices.map(d => `
              <button class="device-card" data-device="${d.id}">
                <span class="device-badge ${d.badge.toLowerCase()}">${d.badge}</span>
                <strong>${d.name}</strong>
                <small>${d.note}</small>
                <div class="device-price">${d.price}</div>
              </button>
            `).join("")}
          </div>

          <div class="split">
            <div class="notice">
              <strong>Contract scheme</strong>
              <select id="maya-contract">
                <option value="">Select contract duration</option>
                <option value="24">24-month installments</option>
                <option value="36">36-month installments</option>
              </select>
            </div>
            <div class="notice">
              <strong>Purchase order</strong>
              <p>Order becomes available after the correct device is selected and the contract term is chosen.</p>
              <button class="primary" id="maya-order-btn" disabled>Submit device purchase order</button>
            </div>
          </div>

          <div id="maya-status" class="alert hidden">Device selected. Complete the contract step to continue.</div>
        </div>
      `;
    },
    bind() {
      const cards = [...document.querySelectorAll("#maya-device-grid .device-card")];
      const contract = document.getElementById("maya-contract");
      const btn = document.getElementById("maya-order-btn");
      const status = document.getElementById("maya-status");
      let selectedDevice = "";

      cards.forEach(card => {
        card.addEventListener("click", () => {
          cards.forEach(c => c.classList.remove("selected"));
          card.classList.add("selected");
          selectedDevice = card.dataset.device;
          status.classList.remove("hidden");
          status.textContent = selectedDevice === "iphone"
            ? "Premium device selected. Choose a term and submit."
            : "Device selected, but it is not the premium tier requested by the customer.";
          if (selectedDevice !== "iphone") registerWrongAction("Incorrect device selected.");
          updateOrderButton();
        });
      });

      contract.addEventListener("change", updateOrderButton);

      function updateOrderButton() {
        btn.disabled = !(selectedDevice === "iphone" && contract.value !== "");
      }

      btn.addEventListener("click", () => {
        if (selectedDevice !== "iphone") {
          registerWrongAction("Attempted to submit an incorrect device order.");
          return;
        }
        finalizeScenario(true, "Premium device order submitted.");
      });
    }
  },

  "brad nolan": {
    kind: "sales",
    render() {
      const orders = [
        ["#773821","Mar 12, 2026","FedEx Ground","Delivered","neutral"],
        ["#991204","May 24, 2026","USPS Priority","In transit","warn"],
        ["#442882","May 23, 2026","UPS Ground","Delivered","neutral"],
        ["#778312","May 21, 2026","DHL Express","Delivered","neutral"],
        ["#129911","May 24, 2026","FedEx Ground","Returned","neutral"],
        ["#884212","May 24, 2026","USPS Priority","Delayed","warn"],
        ["#551823","May 20, 2026","USPS Priority","Delivered","neutral"],
        ["#331210","May 24, 2026","UPS Mail","Processing","neutral"],
        ["#998811","May 19, 2026","DHL Express","Delivered","neutral"],
        ["#120044","May 18, 2026","FedEx Ground","Delivered","neutral"]
      ];

      return `
        <div class="scenario">
          <div class="scenario-lead">
            <span class="eyebrow">Shipment investigation</span>
            <h3>Customer says the parcel placed on May 24 has not arrived.</h3>
            <p>There are several orders near the same dates. Locate the delayed record that matches the customer statement and retrieve the tracking detail.</p>
          </div>

          <div class="note-grid">
            <div class="notice">
              <strong>Customer statement</strong>
              <p>“I placed an order on May 24 and it still has no delivery update.”</p>
            </div>
            <div class="notice">
              <strong>Internal guidance</strong>
              <p>Do not trust the first row that mentions May 24. Verify both the carrier status and the order sequence.</p>
            </div>
          </div>

          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Order date</th>
                  <th>Carrier</th>
                  <th>Status</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                ${orders.map((o,i) => `
                  <tr class="selectable" data-order="brad-${i}">
                    <td class="mono">${o[0]}</td>
                    <td>${o[1]}</td>
                    <td>${o[2]}</td>
                    <td><span class="row-tag ${o[4]}">${o[3]}</span></td>
                    <td>Open record</td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>

          <div id="brad-panel" class="notice hidden">
            <strong>Tracking code</strong>
            <p class="mono" id="brad-tracking">USPS-449102-NY</p>
            <div class="form-actions">
              <button class="primary" id="brad-send-btn">Provide tracking number</button>
              <button class="ghost" id="brad-reset-btn">Clear selection</button>
            </div>
          </div>
        </div>
      `;
    },
    bind() {
      const rows = [...document.querySelectorAll('[data-order^="brad-"]')];
      const panel = document.getElementById("brad-panel");
      const btn = document.getElementById("brad-send-btn");
      const reset = document.getElementById("brad-reset-btn");
      let selected = null;

      rows.forEach((row, idx) => {
        row.addEventListener("click", () => {
          rows.forEach(r => r.classList.remove("selected"));
          row.classList.add("selected");
          selected = idx;
          panel.classList.remove("hidden");
          if (idx !== 5) registerWrongAction("Incorrect order selected.");
        });
      });

      btn.addEventListener("click", () => {
        if (selected !== 5) {
          registerWrongAction("Wrong tracking record confirmed.");
          return;
        }
        finalizeScenario(true, "Tracking number supplied for the delayed parcel.");
      });

      reset.addEventListener("click", () => {
        selected = null;
        rows.forEach(r => r.classList.remove("selected"));
        panel.classList.add("hidden");
      });
    }
  },

  "mathew mcclure": {
    kind: "sales",
    render() {
      return `
        <div class="scenario">
          <div class="scenario-lead">
            <span class="eyebrow">Warranty replacement</span>
            <h3>Customer received a defective item and needs a replacement claim.</h3>
            <p>Three fields are required before the authorization button becomes available. Select the issue carefully to match the incident report.</p>
          </div>

          <div class="split">
            <div class="stack-gap">
              <div class="notice">
                <strong>Delivered item</strong>
                <p>UltraSound Premium Wireless Speaker · Order #330491 · Delivered 3 days ago.</p>
              </div>
              <div class="notice">
                <strong>Claim form</strong>
                <div class="form-grid" style="margin-top:.85rem">
                  <div>
                    <label>Defect reason</label>
                    <select id="mathew-reason">
                      <option value="">Select reason</option>
                      <option value="power">Speaker does not turn on</option>
                      <option value="audio">Severe crackling / static sound</option>
                      <option value="broken">Chassis cracked / damaged package</option>
                    </select>
                  </div>
                  <div>
                    <label>Package condition</label>
                    <select id="mathew-package">
                      <option value="">Select package condition</option>
                      <option value="good">Good</option>
                      <option value="opened">Opened</option>
                      <option value="damaged">Damaged</option>
                    </select>
                  </div>
                  <div>
                    <label>Desired resolution</label>
                    <select id="mathew-resolution">
                      <option value="">Select resolution</option>
                      <option value="replace">Replacement</option>
                      <option value="refund">Refund</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            <div class="stack-gap">
              <div class="notice">
                <strong>Agent note</strong>
                <p>The customer wants a replacement dispatch, but only after the defect and package condition are documented.</p>
              </div>
              <button class="primary" id="mathew-submit" disabled>Authorize replacement dispatch</button>
            </div>
          </div>
        </div>
      `;
    },
    bind() {
      const reason = document.getElementById("mathew-reason");
      const pkg = document.getElementById("mathew-package");
      const resolution = document.getElementById("mathew-resolution");
      const btn = document.getElementById("mathew-submit");

      function sync() {
        btn.disabled = !(reason.value && pkg.value && resolution.value);
      }

      [reason, pkg, resolution].forEach(el => el.addEventListener("change", sync));
      btn.addEventListener("click", () => {
        if (btn.disabled) return registerWrongAction("Attempted to authorize an incomplete claim.");
        if (reason.value !== "audio" || pkg.value !== "damaged" || resolution.value !== "replace") {
          registerWrongAction("Incorrect claim data entered.");
          return;
        }
        finalizeScenario(true, "Replacement dispatch authorized.");
      });
    }
  }
};

let state = {
  agentName: "",
  campaign: "",
  clientName: "",
  timerSecs: 0,
  timerId: null,
  unnecessaryClicks: 0,
  wrongActions: 0,
  hintsUsed: 0,
  verified: false,
  score: 100,
  activeScenario: null,
  selectedPair: null
};

function normalize(text) {
  return String(text || "").trim().toLowerCase().replace(/\s+/g, " ");
}

function showView(id) {
  ["view-registration", "view-campaign-selector", "view-verification", "view-crm-portal", "view-congratulations"]
    .forEach(viewId => document.getElementById(viewId).classList.add("hidden"));
  document.getElementById(id).classList.remove("hidden");
}

function updateTelemetry() {
  document.getElementById("nav-agent-name").textContent = state.agentName || "-";
  document.getElementById("nav-timer").textContent = formatDuration(state.timerSecs);
  document.getElementById("nav-score").textContent = String(Math.max(0, state.score));
  document.getElementById("metric-hints").textContent = String(state.hintsUsed);
  document.getElementById("metric-wrong-actions").textContent = String(state.wrongActions);
  document.getElementById("metric-clicks").textContent = String(state.unnecessaryClicks);
}

function formatDuration(totalSecs) {
  const m = Math.floor(totalSecs / 60);
  const s = totalSecs % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function recalculateScore() {
  state.score = Math.max(
    0,
    100 - (state.unnecessaryClicks * 2) - (state.hintsUsed * 5) - (state.wrongActions * 10)
  );
  return state.score;
}

function startTimer() {
  if (state.timerId) clearInterval(state.timerId);
  state.timerId = setInterval(() => {
    state.timerSecs += 1;
    updateTelemetry();
  }, 1000);
}

function stopTimer() {
  if (state.timerId) clearInterval(state.timerId);
  state.timerId = null;
}

function registerAgentName() {
  const input = document.getElementById("reg-agent-name");
  const name = input.value.trim();
  if (!name) {
    alert("Please enter your name to continue.");
    return;
  }
  state.agentName = name;
  updateTelemetry();
  renderCampaigns();
  showView("view-campaign-selector");
}

function renderCampaigns() {
  const container = document.getElementById("client-buttons-container");
  container.innerHTML = "";
  const campaign = CAMPAIGNS[state.campaign];
  if (!campaign) return;
  campaign.clients.forEach(client => {
    const button = document.createElement("button");
    button.textContent = client;
    button.addEventListener("click", () => launchCallSession(client));
    container.appendChild(button);
  });
  document.getElementById("client-subselector").classList.remove("hidden");
}

function selectCampaignQueue(campaignType) {
  state.campaign = campaignType;
  document.getElementById("client-subselector").classList.remove("hidden");
  renderCampaigns();
}

function launchCallSession(selectedClient) {
  state.clientName = selectedClient;
  state.timerSecs = 0;
  state.unnecessaryClicks = 0;
  state.wrongActions = 0;
  state.hintsUsed = 0;
  state.score = 100;
  state.verified = false;
  state.activeScenario = SCENARIOS[normalize(selectedClient)];
  state.selectedPair = null;
  document.getElementById("live-telemetry-panel").classList.remove("hidden");
  updateTelemetry();
  startTimer();
  setupVerificationScreen();
  showView("view-verification");
}

function setupVerificationScreen() {
  const client = CUSTOMER_REGISTRY[normalize(state.clientName)];
  const badge = document.getElementById("verif-badge");
  const intro = document.getElementById("verification-intro");
  const label = document.getElementById("label-verif-secondary");
  const helper = document.getElementById("helper-verif-sec");
  const inputName = document.getElementById("input-verif-name");
  const inputSec = document.getElementById("input-verif-secondary");

  inputName.value = "";
  inputSec.value = "";
  document.getElementById("verif-error").classList.add("hidden");

  badge.textContent = client.campaign === "banking" ? "Banking verification" : client.campaign === "telecommunications" ? "Telecom verification" : "Sales verification";
  intro.textContent = "Ask the customer for their full name and the matching security credential.";
  label.textContent = client.credentialLabel;
  helper.textContent = client.campaign === "banking"
    ? "Example: 4 digits"
    : client.campaign === "telecommunications"
      ? "Example: 10 digits"
      : "Example: DD/MM/YYYY";
}

function submitSecurityVerification() {
  const client = CUSTOMER_REGISTRY[normalize(state.clientName)];
  const inputName = normalize(document.getElementById("input-verif-name").value);
  const inputSec = normalize(document.getElementById("input-verif-secondary").value);

  const checkName = inputName === normalize(state.clientName);
  const checkSec = inputSec === normalize(client.credential);

  if (checkName && checkSec && client.campaign === state.campaign) {
    state.verified = true;
    buildCrmView();
    showView("view-crm-portal");
  } else {
    state.unnecessaryClicks += 1;
    document.getElementById("verif-error").classList.remove("hidden");
    updateTelemetry();
  }
}

function buildCrmView() {
  const client = CUSTOMER_REGISTRY[normalize(state.clientName)];
  const campaign = CAMPAIGNS[state.campaign];
  document.getElementById("crm-sidebar-name").textContent = state.clientName;
  document.getElementById("crm-title").textContent = campaign.title;
  document.getElementById("crm-subtitle").textContent = campaign.subtitle;
  document.getElementById("crm-badge").textContent = campaign.badge;
  document.getElementById("crm-badge").className = `badge ${state.campaign}`;

  const shell = document.getElementById("scenario-shell");
  shell.innerHTML = SCENARIOS[normalize(state.clientName)].render();
  bindTabs();
  SCENARIOS[normalize(state.clientName)].bind();
  updateTelemetry();
}

function bindTabs() {
  document.querySelectorAll("[data-tabs]").forEach(tabset => {
    const group = tabset.getAttribute("data-tabs");
    const buttons = [...tabset.querySelectorAll("button")];
    buttons.forEach(button => {
      button.addEventListener("click", () => {
        const viewName = button.dataset.tab;
        buttons.forEach(b => b.classList.toggle("active", b === button));
        const root = tabset.parentElement;
        root.querySelectorAll("[data-view]").forEach(view => {
          view.classList.toggle("hidden", view.getAttribute("data-view") !== viewName);
        });
      });
    });
  });
}

function selectRow(row) {
  const table = row.closest("table");
  if (!table) return;
  table.querySelectorAll("tr").forEach(r => r.classList.remove("selected"));
  row.classList.add("selected");
}

function logUnnecessaryClick() {
  state.unnecessaryClicks += 1;
  recalculateScore();
  updateTelemetry();
}

function registerWrongAction(message = "Wrong action selected.") {
  state.wrongActions += 1;
  
  recalculateScore();
  updateTelemetry();

  const alertBox = document.getElementById("scenario-alert") || document.querySelector("#scenario-shell .alert");
  if (alertBox && alertBox.classList.contains("alert")) {
    alertBox.classList.remove("hidden");
    alertBox.textContent = message;
  }

 
}

function requestHint() {
  state.hintsUsed += 1;
  recalculateScore();
  updateTelemetry();

  const scenario = document.querySelector(".scenario");
  if (!scenario) return;
  let hint = scenario.querySelector(".hint-box");
  if (!hint) {
    hint = document.createElement("div");
    hint.className = "notice hint-box";
    scenario.appendChild(hint);
  }
  const client = normalize(state.clientName);
  const hints = {
    "jhon smith": "Compare merchant, amount, posting date, and authorization code together.",
    "peter green": "Deactivate the card before issuing the replacement.",
    "sarah henson": "The difference comes from roaming usage, not the base subscription.",
    "maya pierce": "The premium device is the highest-tier phone in the catalog.",
    "brad nolan": "The delayed order is the one with May 24 and the delayed shipping status.",
    "mathew mcclure": "The claim needs defect reason, package condition, and resolution."
  };
  hint.innerHTML = `<strong>Hint</strong><p>${hints[client] || "Review the customer notes carefully."}</p>`;
}

function computeGrade() {
  const base = state.score;
  if (!state.verified) return "Failed";
  if (base >= 95) return "Expert";
  if (base >= 80) return "Advanced";
  if (base >= 65) return "Competent";
  if (base >= 50) return "Needs Improvement";
  return "Failed";
}

function finalizeScenario(isCorrect, message) {
  stopTimer();
  recalculateScore();
  updateTelemetry();

  document.getElementById("res-metric-agent").textContent = state.agentName;
  document.getElementById("res-metric-campaign").textContent = state.campaign.toUpperCase();
  document.getElementById("res-metric-client").textContent = state.clientName;
  document.getElementById("res-metric-aht").textContent = formatDuration(state.timerSecs);
  document.getElementById("res-metric-clicks").textContent = `${state.unnecessaryClicks} clicks`;
  document.getElementById("res-metric-hints").textContent = String(state.hintsUsed);
  document.getElementById("res-metric-correct").textContent = isCorrect ? "100% successful" : "0% failed";
  document.getElementById("res-metric-grade").textContent = computeGrade();
  document.getElementById("final-message").textContent = message || "Your scorecard is ready.";
  showView("view-congratulations");
}

function resetScenario() {
  if (!state.clientName) return;
  buildCrmView();
}

function returnToLanding() {
  stopTimer();
  state = {
    agentName: "",
    campaign: "",
    clientName: "",
    timerSecs: 0,
    timerId: null,
    unnecessaryClicks: 0,
    wrongActions: 0,
    hintsUsed: 0,
    verified: false,
    score: 100,
    activeScenario: null,
    selectedPair: null
  };
  document.getElementById("reg-agent-name").value = "";
  document.getElementById("client-subselector").classList.add("hidden");
  document.getElementById("live-telemetry-panel").classList.add("hidden");
  updateTelemetry();
  showView("view-registration");
}

document.addEventListener("click", (event) => {
  if (event.target.closest("button, input, select, textarea, option, label, tr, table")) return;
  if (!document.getElementById("view-crm-portal").classList.contains("hidden")) {
    logUnnecessaryClick();
  }
});

window.registerAgentName = registerAgentName;
window.selectCampaignQueue = selectCampaignQueue;
window.submitSecurityVerification = submitSecurityVerification;
window.logUnnecessaryClick = logUnnecessaryClick;
window.requestHint = requestHint;
window.resetScenario = resetScenario;
window.returnToLanding = returnToLanding;
window.finalizeScenario = finalizeScenario;
window.registerWrongAction = registerWrongAction;
window.selectRow = selectRow;

document.addEventListener("DOMContentLoaded", () => {
  updateTelemetry();
});
