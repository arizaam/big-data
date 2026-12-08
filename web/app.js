document.addEventListener("DOMContentLoaded", () => {
    let globalData = null;
    let filteredTransactions = [];
    let currentPage = 1;
    let pageSize = 25;
    let currentSortColumn = "transaction_id";
    let sortAscending = true;

    let categoryChartInstance = null;
    let monthlyChartInstance = null;
    let recommendationChartInstance = null;

    // DOM Elements
    const categoryFilter = document.getElementById("categoryFilter");
    const genderFilter = document.getElementById("genderFilter");
    const recommendationFilter = document.getElementById("recommendationFilter");
    const revenueSlider = document.getElementById("revenueSlider");
    const revenueSliderVal = document.getElementById("revenueSliderVal");
    const resetFiltersBtn = document.getElementById("resetFiltersBtn");

    const kpiTotalRevenue = document.getElementById("kpiTotalRevenue");
    const kpiTotalTransactions = document.getElementById("kpiTotalTransactions");
    const kpiAvgOrderValue = document.getElementById("kpiAvgOrderValue");
    const kpiHighValueCount = document.getElementById("kpiHighValueCount");
    const kpiHighValuePct = document.getElementById("kpiHighValuePct");

    const tableSearch = document.getElementById("tableSearch");
    const pageSizeSelect = document.getElementById("pageSizeSelect");
    const tableBody = document.getElementById("tableBody");
    const pageStart = document.getElementById("pageStart");
    const pageEnd = document.getElementById("pageEnd");
    const totalFiltered = document.getElementById("totalFiltered");
    const pageIndicator = document.getElementById("pageIndicator");
    const prevPageBtn = document.getElementById("prevPageBtn");
    const nextPageBtn = document.getElementById("nextPageBtn");

    // Simulator Elements
    const simAge = document.getElementById("simAge");
    const simGender = document.getElementById("simGender");
    const simCategory = document.getElementById("simCategory");
    const simQuantity = document.getElementById("simQuantity");
    const simPrice = document.getElementById("simPrice");
    const simCalculateBtn = document.getElementById("simCalculateBtn");
    
    const resTotalRevenue = document.getElementById("resTotalRevenue");
    const resProb = document.getElementById("resProb");
    const resBadge = document.getElementById("resBadge");
    const resRecomText = document.getElementById("resRecomText");

    // Fetch results.json
    fetch("results.json")
        .then(response => {
            if (!response.ok) throw new Error("Gagal memuat file results.json");
            return response.json();
        })
        .then(data => {
            globalData = data;
            initDashboard();
        })
        .catch(err => {
            console.error("Error loading data:", err);
            alert("Terjadi kesalahan saat memuat data hasil analisis. Pastikan server lokal berjalan.");
        });

    function initDashboard() {
        // Event listeners for filters
        categoryFilter.addEventListener("change", applyFiltersAndRefresh);
        genderFilter.addEventListener("change", applyFiltersAndRefresh);
        recommendationFilter.addEventListener("change", applyFiltersAndRefresh);
        revenueSlider.addEventListener("input", (e) => {
            revenueSliderVal.textContent = e.target.value;
            applyFiltersAndRefresh();
        });
        resetFiltersBtn.addEventListener("click", resetFilters);

        // Search and pagination listeners
        tableSearch.addEventListener("input", () => {
            currentPage = 1;
            renderTable();
        });
        pageSizeSelect.addEventListener("change", (e) => {
            pageSize = parseInt(e.target.value);
            currentPage = 1;
            renderTable();
        });
        prevPageBtn.addEventListener("click", () => {
            if (currentPage > 1) {
                currentPage--;
                renderTable();
            }
        });
        nextPageBtn.addEventListener("click", () => {
            const maxPage = Math.ceil(filteredTransactions.length / pageSize) || 1;
            if (currentPage < maxPage) {
                currentPage++;
                renderTable();
            }
        });

        // Table sorting listeners
        document.querySelectorAll(".data-table th[data-sort]").forEach(th => {
            th.addEventListener("click", () => {
                const col = th.getAttribute("data-sort");
                if (currentSortColumn === col) {
                    sortAscending = !sortAscending;
                } else {
                    currentSortColumn = col;
                    sortAscending = true;
                }
                sortTransactions();
                renderTable();
            });
        });

        // Simulator calculation listener
        simCalculateBtn.addEventListener("click", runLiveSimulation);
        
        // Tab buttons listeners
        document.querySelectorAll(".tab-btn").forEach(btn => {
            btn.addEventListener("click", () => {
                document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
                document.querySelectorAll(".tab-content").forEach(c => c.classList.remove("active"));
                btn.classList.add("active");
                const targetTab = btn.getAttribute("data-tab");
                document.getElementById(targetTab).classList.add("active");
            });
        });

        // Initial filter run
        applyFiltersAndRefresh();
        runLiveSimulation();
    }

    function resetFilters() {
        categoryFilter.value = "ALL";
        genderFilter.value = "ALL";
        recommendationFilter.value = "ALL";
        revenueSlider.value = 0;
        revenueSliderVal.textContent = "0";
        tableSearch.value = "";
        applyFiltersAndRefresh();
    }

    function applyFiltersAndRefresh() {
        const catVal = categoryFilter.value;
        const genVal = genderFilter.value;
        const recVal = recommendationFilter.value;
        const minRev = parseFloat(revenueSlider.value) || 0;

        filteredTransactions = globalData.transactions.filter(t => {
            if (catVal !== "ALL" && t.product_category !== catVal) return false;
            if (genVal !== "ALL" && t.gender !== genVal) return false;
            if (recVal !== "ALL") {
                if (recVal === "Reward" && t.prediction_tuned !== 1) return false;
                if (recVal === "Promo" && t.prediction_tuned !== 0) return false;
            }
            if (t.total_amount < minRev) return false;
            return true;
        });

        updateKPIs();
        updateCharts();
        currentPage = 1;
        sortTransactions();
        renderTable();
    }

    function updateKPIs() {
        const count = filteredTransactions.length;
        if (count === 0) {
            kpiTotalRevenue.textContent = "$0";
            kpiTotalTransactions.textContent = "0";
            kpiAvgOrderValue.textContent = "$0";
            kpiHighValueCount.textContent = "0 (0%)";
            kpiHighValuePct.textContent = "0%";
            return;
        }

        const totalRev = filteredTransactions.reduce((sum, t) => sum + t.total_amount, 0);
        const avgRev = totalRev / count;
        const highValCnt = filteredTransactions.filter(t => t.is_high_value === 1).length;
        const highValPct = ((highValCnt / count) * 100).toFixed(1);

        kpiTotalRevenue.textContent = "$" + totalRev.toLocaleString("en-US", {minimumFractionDigits: 0, maximumFractionDigits: 0});
        kpiTotalTransactions.textContent = count.toLocaleString("en-US");
        kpiAvgOrderValue.textContent = "$" + avgRev.toLocaleString("en-US", {minimumFractionDigits: 2, maximumFractionDigits: 2});
        kpiHighValueCount.innerHTML = `${highValCnt} (<span id="kpiHighValuePct">${highValPct}%</span>)`;
    }

    function updateCharts() {
        // 1. Category Chart
        const catMap = {};
        filteredTransactions.forEach(t => {
            const cat = t.product_category;
            if (!catMap[cat]) catMap[cat] = { revenue: 0, count: 0 };
            catMap[cat].revenue += t.total_amount;
            catMap[cat].count += 1;
        });

        const categories = Object.keys(catMap);
        const catRevenues = categories.map(c => catMap[c].revenue);
        const catCounts = categories.map(c => catMap[c].count);

        if (categoryChartInstance) categoryChartInstance.destroy();
        const ctxCat = document.getElementById("categoryChart").getContext("2d");
        categoryChartInstance = new Chart(ctxCat, {
            type: "bar",
            data: {
                labels: categories,
                datasets: [
                    {
                        label: "Total Revenue ($)",
                        data: catRevenues,
                        backgroundColor: "rgba(37, 99, 235, 0.8)",
                        borderColor: "rgba(37, 99, 235, 1)",
                        borderWidth: 1,
                        yAxisID: 'y'
                    },
                    {
                        label: "Jumlah Transaksi",
                        data: catCounts,
                        backgroundColor: "rgba(16, 185, 129, 0.8)",
                        borderColor: "rgba(16, 185, 129, 1)",
                        borderWidth: 1,
                        yAxisID: 'y1'
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                let label = context.dataset.label || '';
                                if (label) label += ': ';
                                if (context.parsed.y !== null) {
                                    if (context.datasetIndex === 0) {
                                        label += '$' + context.parsed.y.toLocaleString();
                                    } else {
                                        label += context.parsed.y + ' transaksi';
                                    }
                                }
                                return label;
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        type: 'linear',
                        display: true,
                        position: 'left',
                        title: { display: true, text: 'Revenue ($)' }
                    },
                    y1: {
                        type: 'linear',
                        display: true,
                        position: 'right',
                        grid: { drawOnChartArea: false },
                        title: { display: true, text: 'Jumlah Transaksi' }
                    }
                }
            }
        });

        // 2. Monthly Trend Chart
        const monthlyMap = {};
        globalData.monthly_aggregates.forEach(m => {
            monthlyMap[m.year_month] = { revenue: 0, count: 0 };
        });
        
        filteredTransactions.forEach(t => {
            const ym = t.date.substring(0, 7);
            if (monthlyMap[ym]) {
                monthlyMap[ym].revenue += t.total_amount;
                monthlyMap[ym].count += 1;
            }
        });

        const months = Object.keys(monthlyMap).sort();
        const monthlyRevenues = months.map(m => monthlyMap[m].revenue);

        if (monthlyChartInstance) monthlyChartInstance.destroy();
        const ctxMonth = document.getElementById("monthlyChart").getContext("2d");
        monthlyChartInstance = new Chart(ctxMonth, {
            type: "line",
            data: {
                labels: months,
                datasets: [{
                    label: "Revenue Bulanan ($)",
                    data: monthlyRevenues,
                    borderColor: "#2563eb",
                    backgroundColor: "rgba(37, 99, 235, 0.1)",
                    borderWidth: 2,
                    fill: true,
                    tension: 0.3,
                    pointRadius: 4,
                    pointBackgroundColor: months.map(m => m === "2024-01" ? "#ef4444" : "#2563eb")
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const ym = context.label;
                                let text = 'Revenue: $' + context.parsed.y.toLocaleString();
                                if (ym === "2024-01") text += ' (Bulan Parsial / 2 Transaksi)';
                                return text;
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        title: { display: true, text: 'Total Revenue ($)' }
                    },
                    x: {
                        title: { display: true, text: 'Bulan (yyyy-MM)' }
                    }
                }
            }
        });

        // 3. Recommendation Donut Chart
        let rewardCnt = 0;
        let promoCnt = 0;
        filteredTransactions.forEach(t => {
            if (t.prediction_tuned === 1) rewardCnt++;
            else promoCnt++;
        });

        if (recommendationChartInstance) recommendationChartInstance.destroy();
        const ctxRec = document.getElementById("recommendationChart").getContext("2d");
        recommendationChartInstance = new Chart(ctxRec, {
            type: "doughnut",
            data: {
                labels: ["Reward / Loyalitas", "Promo Pembelian"],
                datasets: [{
                    data: [rewardCnt, promoCnt],
                    backgroundColor: ["#10b981", "#f59e0b"],
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }

    function sortTransactions() {
        filteredTransactions.sort((a, b) => {
            let valA = a[currentSortColumn];
            let valB = b[currentSortColumn];

            if (typeof valA === "string") {
                valA = valA.toLowerCase();
                valB = valB.toLowerCase();
            }

            if (valA < valB) return sortAscending ? -1 : 1;
            if (valA > valB) return sortAscending ? 1 : -1;
            return 0;
        });
    }

    function renderTable() {
        const searchTerm = tableSearch.value.toLowerCase().trim();
        let searchFiltered = filteredTransactions;

        if (searchTerm !== "") {
            searchFiltered = filteredTransactions.filter(t => 
                t.customer_id.toLowerCase().includes(searchTerm) ||
                t.transaction_id.toString().includes(searchTerm) ||
                t.product_category.toLowerCase().includes(searchTerm) ||
                t.gender.toLowerCase().includes(searchTerm) ||
                t.rekomendasi.toLowerCase().includes(searchTerm)
            );
        }

        const totalItems = searchFiltered.length;
        const maxPage = Math.ceil(totalItems / pageSize) || 1;
        if (currentPage > maxPage) currentPage = maxPage;

        const startIndex = (currentPage - 1) * pageSize;
        const endIndex = Math.min(startIndex + pageSize, totalItems);
        const paginatedData = searchFiltered.slice(startIndex, endIndex);

        tableBody.innerHTML = "";
        if (paginatedData.length === 0) {
            tableBody.innerHTML = `<tr><td colspan="10" style="text-align: center; padding: 2rem; color: var(--text-muted);">Tidak ada transaksi yang cocok dengan pencarian atau filter.</td></tr>`;
        } else {
            paginatedData.forEach(t => {
                const tr = document.createElement("tr");
                const badgeClass = t.prediction_tuned === 1 ? "badge-success" : "badge-secondary";
                const badgeText = t.prediction_tuned === 1 ? "High-Value" : "Normal";
                
                tr.innerHTML = `
                    <td><strong>#${t.transaction_id}</strong></td>
                    <td>${t.date}</td>
                    <td><code>${t.customer_id}</code></td>
                    <td>${t.gender}</td>
                    <td>${t.age}</td>
                    <td>${t.product_category}</td>
                    <td><strong>$${t.total_amount.toLocaleString()}</strong></td>
                    <td>${(t.probability_high_value * 100).toFixed(1)}%</td>
                    <td><span class="badge ${badgeClass}">${badgeText}</span></td>
                    <td>${t.rekomendasi}</td>
                `;
                tableBody.appendChild(tr);
            });
        }

        pageStart.textContent = totalItems === 0 ? 0 : startIndex + 1;
        pageEnd.textContent = endIndex;
        totalFiltered.textContent = totalItems;
        pageIndicator.textContent = `Halaman ${currentPage} / ${maxPage}`;
    }

    function runLiveSimulation() {
        const age = parseFloat(simAge.value) || 35;
        const gender = simGender.value;
        const category = simCategory.value;
        const qty = parseFloat(simQuantity.value) || 2;
        const price = parseFloat(simPrice.value) || 100;

        const totalAmt = qty * price;

        // Model coefficients from globalData.model_auc_070.coefficients
        const coef = globalData.model_auc_070.coefficients;
        const gIdx = globalData.model_auc_070.string_indexer_mapping.gender[gender];
        const cIdx = globalData.model_auc_070.string_indexer_mapping.category[category];

        const z = coef.intercept_w0 + (coef.age_w1 * age) + (coef.gender_index_w2 * gIdx) + (coef.category_index_w3 * cIdx);
        const prob = 1.0 / (1.0 + Math.exp(-Math.max(-50, Math.min(50, z))));

        const predTuned = prob >= 0.18 ? 1 : 0;
        const recommendation = predTuned === 1 
            ? "Berikan reward atau program loyalitas" 
            : "Berikan promo untuk mendorong pembelian";

        resTotalRevenue.textContent = "$" + totalAmt.toLocaleString("en-US", {minimumFractionDigits: 2, maximumFractionDigits: 2});
        resProb.textContent = (prob * 100).toFixed(1) + "%";
        
        if (predTuned === 1) {
            resBadge.className = "badge badge-success";
            resBadge.textContent = "High Value Customer";
            resRecomText.textContent = recommendation;
        } else {
            resBadge.className = "badge badge-secondary";
            resBadge.textContent = "Normal Customer";
            resRecomText.textContent = recommendation;
        }
    }
});
