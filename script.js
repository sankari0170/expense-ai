let expenses = JSON.parse(localStorage.getItem("expenses")) || [];
let budget = parseInt(localStorage.getItem("budget")) || 0;

let barChart, pieChart;

window.onload = function() {
    document.getElementById("budgetDisplay").innerText = "₹" + budget;
    updateUI();
};

// Tabs
function showTab(tab, btn) {
    document.getElementById("dashboard").style.display = "none";
    document.getElementById("analytics").style.display = "none";
    document.getElementById(tab).style.display = "block";

    document.querySelectorAll(".sidebar button").forEach(b => b.classList.remove("active-tab"));
    btn.classList.add("active-tab");
}

// Budget
function setBudget() {
    let val = document.getElementById("budget").value;
    if (!val) return;

    budget = parseInt(val);
    localStorage.setItem("budget", budget);
    updateUI();
}

function deleteBudget() {
    budget = 0;
    localStorage.removeItem("budget");
    updateUI();
}

// Category
function categorize(desc) {
    desc = desc.toLowerCase();
    if (desc.includes("food")) return "Food";
    if (desc.includes("bus")) return "Travel";
    if (desc.includes("movie")) return "Entertainment";
    return "Other";
}

// Add
function addExpense() {
    let amount = parseInt(document.getElementById("amount").value);
    let desc = document.getElementById("desc").value;
    let date = document.getElementById("date").value;

    if (!amount || !date) return;

    expenses.push({amount, category:categorize(desc), date});
    localStorage.setItem("expenses", JSON.stringify(expenses));

    updateUI();
}

// Display
function display() {
    let list = document.getElementById("list");
    list.innerHTML = "";

    let selectedIndex = null;

    expenses.forEach((e, i) => {
        let li = document.createElement("li");
        li.className = "expense-item";

        let text = document.createElement("span");
        text.innerText = `₹${e.amount} - ${e.category}`;

        let delBtn = document.createElement("button");
        delBtn.innerText = "Delete";
        delBtn.className = "delete-btn";
        delBtn.style.display = "none"; // hidden by default

        delBtn.onclick = function (event) {
            event.stopPropagation();
            expenses.splice(i, 1);
            localStorage.setItem("expenses", JSON.stringify(expenses));
            updateUI();
        };

        li.appendChild(text);
        li.appendChild(delBtn);

        // click expense → toggle delete button
        li.onclick = function () {
            // hide all other delete buttons
            document.querySelectorAll("#list button").forEach(btn => {
                btn.style.display = "none";
            });

            // toggle current one
            if (selectedIndex === i) {
                delBtn.style.display = "none";
                selectedIndex = null;
            } else {
                delBtn.style.display = "inline-block";
                selectedIndex = i;
            }
        };

        list.appendChild(li);
    });

    // click outside → hide delete buttons
    document.addEventListener("click", function (e) {
        if (!e.target.closest("#list")) {
            document.querySelectorAll("#list button").forEach(btn => {
                btn.style.display = "none";
            });
            selectedIndex = null;
        }
    });
}

// ✅ FIXED CURRENT MONTH + YEAR
function currentTotal() {
    let now = new Date();
    let total = 0;

    expenses.forEach(e=>{
        let d = new Date(e.date);
        if(
            d.getMonth() === now.getMonth() &&
            d.getFullYear() === now.getFullYear()
        ){
            total += e.amount;
        }
    });

    document.getElementById("total").innerText = "₹" + total;

    document.getElementById("alert").innerText =
        total > budget ? "🚨 Budget Exceeded!" : "";
}

// Charts (same)
function charts() {
    let months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    let data = new Array(12).fill(0);
    let cat = {Food:0, Travel:0, Entertainment:0, Other:0};

    expenses.forEach(e=>{
        let d = new Date(e.date);
        data[d.getMonth()] += e.amount;
        cat[e.category] += e.amount;
    });

    if(barChart) barChart.destroy();
    if(pieChart) pieChart.destroy();

    barChart = new Chart(document.getElementById("barChart"), {
        type:'bar',
        data:{ labels: months, datasets:[{ data:data, backgroundColor:"#3b82f6" }] },
        options:{
            scales:{
                x:{ ticks:{ color:"white" }},
                y:{ ticks:{ color:"white" }}
            }
        }
    });

    pieChart = new Chart(document.getElementById("pieChart"), {
        type:'pie',
        data:{
            labels:Object.keys(cat),
            datasets:[{
                data:Object.values(cat),
                backgroundColor:["#1e40af","#2563eb","#3b82f6","#60a5fa"]
            }]
        }
    });
}

// ✅ FIXED AI (REAL LOGIC)
function ai() {
    let now = new Date();
    let total = 0;
    let cat = {Food:0, Travel:0, Entertainment:0, Other:0};

    expenses.forEach(e=>{
        let d = new Date(e.date);
        if(d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()){
            total += e.amount;
            cat[e.category] += e.amount;
        }
    });

    let msg = "";

    if (total > budget) msg += "⚠️ You exceeded your budget. ";
    else msg += "✅ You are within budget. ";

    let max = Object.keys(cat).reduce((a,b)=> cat[a]>cat[b]?a:b);

    if(cat[max] > 0){
        msg += `You spent more on ${max}. Try reducing it.`;
    }

    document.getElementById("aiSuggestion").innerText = msg;
}

// Update
function updateUI() {
    display();
    currentTotal();
    charts();
    ai();
    document.getElementById("budgetDisplay").innerText = "₹" + budget;
}