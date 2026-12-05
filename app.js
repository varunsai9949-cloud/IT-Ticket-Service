/* HelpDesk AI - browser-only ticket triage application */
const STORAGE_KEY = "helpdeskAI_tickets_v1";

const categoryRules = [
  { category: "Security", team: "Security Team",
    words: ["virus", "phishing", "hacked", "suspicious", "malware", "lost laptop"],
    reply: "Do not click anything else or enter your credentials. Disconnect from Wi-Fi if you suspect malware. Our Security Team will review the incident and guide you." },
  { category: "Login / Account", team: "Identity & Access Team",
    words: ["password", "login", "log in", "locked", "otp", "sign in", "account"],
    reply: "Please try the self-service password reset or account unlock process. If the issue continues, our Identity & Access Team will help restore your access." },
  { category: "Hardware / Laptop", team: "Desktop Support Team",
    words: ["laptop", "screen", "battery", "keyboard", "mouse", "printer", "charger", "monitor"],
    reply: "Please check the device connections and restart it if it is safe to do so. Our Desktop Support Team will review the hardware issue and arrange the next steps." },
  { category: "Software Access / Installation", team: "Application Support Team",
    words: ["install", "access", "licence", "license", "software", "excel", "application", "app", "crash"],
    reply: "Thanks for the details. Our Application Support Team will verify the required software or access and help with installation, permissions or troubleshooting." },
  { category: "Network / Internet / VPN", team: "Network Team",
    words: ["wifi", "wi-fi", "internet", "vpn", "network", "connect", "shared drive"],
    reply: "Please reconnect to the network or VPN and try again. If the issue continues, our Network Team will investigate the connection." },
  { category: "Email / Collaboration", team: "Messaging Team",
    words: ["email", "mail", "outlook", "gmail", "teams", "meet", "mailbox"],
    reply: "Please refresh your mail or collaboration application and check your connection. Our Messaging Team will investigate the syncing or communication issue." }
];

const priorityRules = [
  { priority: "P1", label: "Critical", words: ["everyone", "all users", "whole team", "nobody", "server down", "virus", "hacked", "suspicious", "phishing"], reason: "Critical impact or a potential security risk was identified." },
  { priority: "P2", label: "High", words: ["can't", "cant", "cannot", "not working", "won't turn on", "wont turn on", "not switching on", "urgent", "deadline", "locked"], reason: "The description suggests that work is blocked or urgent." },
  { priority: "P3", label: "Medium", words: ["slow", "sometimes", "keeps disconnecting", "not syncing", "error", "crash"], reason: "The issue may slow work, but a workaround may exist." },
  { priority: "P4", label: "Low", words: ["please install", "request", "access to", "how do i", "new"], reason: "This appears to be a request or question rather than a service outage." }
];

function classifyTicket(description) {
  const text = description.toLowerCase();
  for (const rule of categoryRules) {
    if (rule.words.some(word => text.includes(word))) return rule;
  }
  return {
    category: "Other",
    team: "Service Desk (Level 1)",
    reply: "Thank you for contacting the service desk. We have received your request and our Level 1 team will review it and guide you through the next steps."
  };
}

function getPriority(description) {
  const text = description.toLowerCase();
  for (const rule of priorityRules) {
    const matchedWord = rule.words.find(word => text.includes(word));
    if (matchedWord) {
      return { priority: rule.priority, label: rule.label, reason: `${rule.priority} because the ticket contains “${matchedWord}”. ${rule.reason}` };
    }
  }
  return { priority: "P3", label: "Medium", reason: "P3 is the default because no P1, P2, P3 or P4 priority keyword matched." };
}

function triageTicket(description) {
  const category = classifyTicket(description);
  const priority = getPriority(description);
  return { category: category.category, team: category.team, reply: category.reply, priority: priority.priority, priorityLabel: priority.label, reason: priority.reason };
}

function getSampleTickets() {
  const examples = [
    ["Ravi", "I forgot my password and now my account is locked after 3 tries"],
    ["Sneha", "Nobody on the 3rd floor can connect to wifi"],
    ["Arjun", "laptop not switching on since morning, urgent submission today"],
    ["Priya", "Please give me access to Power BI, my manager approved it"],
    ["Kiran", "VPN keeps disconnecting every 10 min when I work from home"],
    ["Meera", "I clicked a suspicious link in an email, now my browser is acting weird"],
    ["Rahul", "Outlook not syncing new mails, old ones show fine"],
    ["Divya", "Excel crashes every time I open the big sales file"],
    ["Vikram", "OTP for login is not coming to my phone, cant access anything"],
    ["Ananya", "Can I get a new mouse for my desk?"]
  ];
  return examples.map((item, index) => {
    const result = triageTicket(item[1]);
    return { id: `T${String(index + 1).padStart(3, "0")}`, name: item[0], email: `${item[0].toLowerCase()}@example.com`, text: item[1], ...result, createdAt: "Sample ticket" };
  });
}

function readSavedTickets() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(stored) ? stored : [];
  } catch (error) {
    console.warn("Could not read saved tickets:", error);
    return [];
  }
}

function saveTicket(ticket) {
  const tickets = readSavedTickets();
  tickets.unshift(ticket);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tickets));
}

function getAllTickets() {
  return [...readSavedTickets(), ...getSampleTickets()];
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[character]);
}

function showFieldError(input, errorId, message) {
  const error = document.getElementById(errorId);
  if (error) error.textContent = message;
  if (input) input.classList.toggle("invalid", Boolean(message));
}

function initialiseTicketForm() {
  const form = document.getElementById("ticket-form");
  if (!form) return;
  const nameInput = document.getElementById("employee-name");
  const emailInput = document.getElementById("employee-email");
  const descriptionInput = document.getElementById("ticket-description");
  const count = document.getElementById("char-count");

  descriptionInput.addEventListener("input", () => {
    count.textContent = `${descriptionInput.value.length} / 1000`;
    if (descriptionInput.value.trim().length >= 10) showFieldError(descriptionInput, "description-error", "");
  });

  form.addEventListener("submit", event => {
    event.preventDefault();
    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const description = descriptionInput.value.trim();
    const emailIsValid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
    let valid = true;

    showFieldError(nameInput, "name-error", name ? "" : "Please enter your name.");
    showFieldError(emailInput, "email-error", !email ? "Please enter your email address." : (!emailIsValid ? "Please enter a valid email address." : ""));
    showFieldError(descriptionInput, "description-error", !description ? "Please describe your issue." : (description.length < 10 ? "Description must be at least 10 characters." : (description.length > 1000 ? "Description cannot exceed 1000 characters." : "")));
    if (!name || !email || !emailIsValid || description.length < 10 || description.length > 1000) valid = false;
    if (!valid) {
      const firstInvalid = form.querySelector(".invalid");
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    const analysis = triageTicket(description);
    const ticket = {
      id: `HD-${Date.now().toString().slice(-7)}`,
      name, email, text: description, ...analysis,
      createdAt: new Date().toLocaleString()
    };
    try {
      saveTicket(ticket);
      renderResult(ticket);
      form.reset();
      count.textContent = "0 / 1000";
      document.querySelectorAll(".field-error").forEach(node => node.textContent = "");
    } catch (error) {
      alert("Your browser could not save this ticket. Please check available browser storage and try again.");
      console.error(error);
    }
  });
}

function renderResult(ticket) {
  const card = document.getElementById("result-card");
  card.classList.remove("hidden");
  card.innerHTML = `
    <div class="result-top"><div><span class="eyebrow">TRIAGE COMPLETE · ${escapeHTML(ticket.id)}</span><h2>Your ticket has been analysed</h2><span class="muted-text">Submitted by ${escapeHTML(ticket.name)} · ${escapeHTML(ticket.createdAt)}</span></div><span class="success-mark">✓</span></div>
    <div class="result-grid">
      <div class="result-item"><span>DETECTED CATEGORY</span><strong>${escapeHTML(ticket.category)}</strong></div>
      <div class="result-item"><span>PRIORITY</span><strong><span class="priority-badge ${ticket.priority.toLowerCase()}">${escapeHTML(ticket.priority)} · ${escapeHTML(ticket.priorityLabel)}</span></strong></div>
      <div class="result-item"><span>ASSIGNED SUPPORT TEAM</span><strong>${escapeHTML(ticket.team)}</strong></div>
    </div>
    <div class="reason-box"><strong>Why this priority?</strong>${escapeHTML(ticket.reason)}</div>
    <div class="reply-box"><strong>Suggested first response</strong>“${escapeHTML(ticket.reply)}”</div>
    <div class="result-actions"><a class="button button-primary" href="tickets.html">View all tickets →</a><a class="button button-secondary" href="raise-ticket.html">Raise another</a></div>`;
  card.scrollIntoView({ behavior: "smooth", block: "start" });
}

function renderTicketsPage() {
  const body = document.getElementById("tickets-body");
  if (!body) return;
  const categoryFilter = document.getElementById("category-filter");
  const priorityFilter = document.getElementById("priority-filter");
  const searchInput = document.getElementById("ticket-search");
  const categories = [...new Set(getAllTickets().map(ticket => ticket.category))].sort();
  categories.forEach(category => {
    const option = document.createElement("option");
    option.value = category;
    option.textContent = category;
    categoryFilter.appendChild(option);
  });

  function draw() {
    const allTickets = getAllTickets();
    const category = categoryFilter.value;
    const priority = priorityFilter.value;
    const query = searchInput.value.toLowerCase().trim();
    const filtered = allTickets.filter(ticket => {
      const matchesCategory = !category || ticket.category === category;
      const matchesPriority = !priority || ticket.priority === priority;
      const searchable = `${ticket.id} ${ticket.name} ${ticket.email} ${ticket.text} ${ticket.team} ${ticket.category}`.toLowerCase();
      return matchesCategory && matchesPriority && searchable.includes(query);
    });

    body.innerHTML = filtered.map(ticket => `
      <tr>
        <td><span class="ticket-id">${escapeHTML(ticket.id)}</span><br><span class="team-name">${escapeHTML(ticket.createdAt || "")}</span></td>
        <td><span class="ticket-person">${escapeHTML(ticket.name)}</span><span class="ticket-description">${escapeHTML(ticket.text)}</span></td>
        <td>${escapeHTML(ticket.category)}</td>
        <td><span class="priority-badge ${ticket.priority.toLowerCase()}">${escapeHTML(ticket.priority)}</span></td>
        <td><span class="team-name">${escapeHTML(ticket.team)}</span></td>
      </tr>`).join("");
    document.getElementById("ticket-count").textContent = filtered.length;
    document.getElementById("empty-state").classList.toggle("hidden", filtered.length !== 0);
    updateMetrics(allTickets);
  }
  categoryFilter.addEventListener("change", draw);
  priorityFilter.addEventListener("change", draw);
  searchInput.addEventListener("input", draw);
  draw();
}

function updateMetrics(tickets) {
  const count = priority => tickets.filter(ticket => ticket.priority === priority).length;
  document.getElementById("metric-total").textContent = tickets.length;
  document.getElementById("metric-p1").textContent = count("P1");
  document.getElementById("metric-p2").textContent = count("P2");
  document.getElementById("metric-categories").textContent = new Set(tickets.map(ticket => ticket.category)).size;
  const chart = document.getElementById("category-chart");
  const totals = {};
  tickets.forEach(ticket => totals[ticket.category] = (totals[ticket.category] || 0) + 1);
  const max = Math.max(1, ...Object.values(totals));
  chart.innerHTML = Object.entries(totals).sort((a, b) => b[1] - a[1]).map(([name, total]) => `
    <div class="bar-item"><div class="bar-label"><span>${escapeHTML(name)}</span><strong>${total}</strong></div><div class="bar-track"><i style="width:${(total / max) * 100}%"></i></div></div>`).join("");
}

function initialiseTheme() {
  const savedTheme = localStorage.getItem("helpdeskAI_theme");
  if (savedTheme === "dark") document.body.classList.add("dark");
  document.querySelectorAll(".theme-toggle").forEach(button => {
    button.textContent = document.body.classList.contains("dark") ? "☀" : "☾";
    button.addEventListener("click", () => {
      document.body.classList.toggle("dark");
      const dark = document.body.classList.contains("dark");
      localStorage.setItem("helpdeskAI_theme", dark ? "dark" : "light");
      document.querySelectorAll(".theme-toggle").forEach(item => item.textContent = dark ? "☀" : "☾");
    });
  });
}

function initialiseMobileMenu() {
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".main-nav");
  if (!toggle || !nav) return;
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initialiseTheme();
  initialiseMobileMenu();
  initialiseTicketForm();
  renderTicketsPage();
});
