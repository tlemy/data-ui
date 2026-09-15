<script lang="ts">
    import Chart from 'chart.js/auto';
    import { onMount, onDestroy, tick } from "svelte";
    import SectionContainer from "../Utilities/Section.svelte";
    import * as titles from "../../Constant/ComponentTitle";
    import { SupplierClient } from "../../Client/SupplierClient";
    import { SupplierDto } from "../../Dto/SupplierDto";

    const client: SupplierClient = SupplierClient.getInstance();
    const limit: number = 78;

    let pages: SupplierDto[][] = $state([]);
    let suppliers: SupplierDto[] = $state([]);
    let currentPage: number = $state(0);
    let totalPages: number = $state(1);
    let maxAmount: bigint = $state(BigInt(100000000000));
    let isLoading: boolean = $state(false);

    let chartCanvas: HTMLCanvasElement | null = null;
    let chart: any = null;
    let selectedIndex: number | null = $state(null);

    onMount(() => {
        initSuppliers();
    });

    function getLastAmount(lastSup: SupplierDto | undefined): bigint
    {
        return lastSup ? lastSup.getAmountCents() : maxAmount;
    }

    async function initSuppliers() {
        if (isLoading) return;

        isLoading = true;

        try {
            const firstPage = await client.getSupplierMultiSelect(maxAmount, limit);
            if (firstPage.length === 0) {
                suppliers = [];
                pages = [];
                currentPage = 0;
                totalPages = 1;
                isLoading = false;
                return;
            }

            pages = [firstPage];
            suppliers = firstPage;
            currentPage = 0;
            totalPages = pages.length;
            maxAmount = getLastAmount(firstPage.at(firstPage.length - 1));

            createChart();

            await tick();
            if (suppliers.length > 0) {
                selectIndex(0);
            }
        } finally {
            isLoading = false;
        }
    }

    function createChart()
    {
        if (!chartCanvas) return;

        const labels = suppliers.map(s => s.getSeaoName());
        const data = suppliers.map(s => {
            const v: any = s.getAmountCents();
            return typeof v === 'bigint' ? Number(v) : v;
        });

        const defaultColor = 'rgba(54, 162, 235, 0.6)';
        const selectedColor = 'rgba(8, 63, 135, 1)';
        const backgroundColor = data.map((_: any, i: number) => (selectedIndex === i ? selectedColor : defaultColor));

        if (chart) {
            chart.destroy();
        }

        chart = new Chart(chartCanvas, {
            type: 'bar',
            data: {
                labels,
                datasets: [
                    {
                        label: 'Amount (CAD)',
                        data,
                        backgroundColor
                    }
                ]
            },
            options: {
                onClick: (evt: any, elements: any[]) => {
                    if (elements && elements.length > 0) {
                        const idx = elements[0].index;
                        selectIndex(idx);
                    }
                },
                animation: false,
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    x: {
                        display: false
                    },
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }

    function updateChart()
    {
        if (!chart) {
            createChart();
            return;
        }

        chart.data.labels = suppliers.map(s => s.getSeaoName());
        chart.data.datasets[0].data = suppliers.map(s => {
            const v: any = s.getAmountCents();
            return typeof v === 'bigint' ? Number(v) : v;
        });

        const defaultColor = 'rgba(54, 162, 235, 0.6)';
        const selectedColor = 'rgba(8, 63, 135, 1)';
        chart.data.datasets[0].backgroundColor = chart.data.labels.map((_: any, i: number) => (selectedIndex === i ? selectedColor : defaultColor));
        chart.update();
    }

    function formatDollar(value: number | string | bigint) {
        const n = typeof value === 'bigint' ? Number(value) : Number(value || 0);
        const rounded = Math.round(n);
        return '$ ' + rounded.toLocaleString().replace(/,/g, ' ');
    }

    function selectIndex(idx: number) {
        selectedIndex = idx;
        const el = document.querySelector(`.supplier-list li[data-index="${idx}"]`) as HTMLElement | null;
        if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        updateChart();
    }

    function handleListClick(idx: number) {
        if (selectedIndex === idx) {
            selectedIndex = null;
        } else {
            selectIndex(idx);
        }
        updateChart();
    }

    async function goToPreviousPage() {
        if (currentPage <= 0 || isLoading) return;

        currentPage -= 1;
        suppliers = pages[currentPage] ?? [];
        selectedIndex = null;
        updateChart();

        await tick();
        if (suppliers.length > 0) {
            selectIndex(0);
        }
    }

    async function goToNextPage() {
        if (isLoading) return;

        if (currentPage < pages.length - 1) {
            currentPage += 1;
            suppliers = pages[currentPage] ?? [];
            selectedIndex = null;
            updateChart();

            await tick();
            if (suppliers.length > 0) {
                selectIndex(0);
            }
            return;
        }

        isLoading = true;

        try {
            const nextPage = await client.getSupplierMultiSelect(maxAmount, limit);
            if (nextPage.length === 0) {
                return;
            }

            pages = [...pages, nextPage];
            currentPage = pages.length - 1;
            suppliers = nextPage;
            totalPages = pages.length;
            maxAmount = getLastAmount(nextPage.at(nextPage.length - 1));
            selectedIndex = null;
            createChart();

            await tick();
            if (suppliers.length > 0) {
                selectIndex(0);
            }
        } finally {
            isLoading = false;
        }
    }

    onDestroy(() => {
        if (chart) {
            chart.destroy();
            chart = null;
        }
    });
</script>

<SectionContainer title={titles.SUPPLIER}>
    <div class="supplier-section">
        <div class="chart-legend" aria-label="Chart legend">
            <span class="chart-legend-swatch"></span>
            <span>Amount (CAD)</span>
        </div>

        <div class="chart-wrapper">
            <canvas bind:this={chartCanvas}></canvas>
        </div>

        <div class="supplier-pagination" aria-label="Supplier pagination">
            <button class="page-btn" type="button" onclick={goToPreviousPage} disabled={currentPage === 0 || isLoading} aria-label="Previous page">
                ←
            </button>
            <span class="page-indicator">{currentPage + 1} / {totalPages}</span>
            <button class="page-btn" type="button" onclick={goToNextPage} disabled={isLoading} aria-label="Next page">
                →
            </button>
        </div>

        <ul class="supplier-list">
            {#if suppliers.length > 0}
                {#each suppliers as sup, i}
                    <li data-index={i} class:selected={selectedIndex === i}>
                        <button type="button" class="supplier-rect" onclick={() => handleListClick(i)}>
                            <h6>{sup.getSeaoName()}</h6>
                            <p class="amount">{formatDollar(typeof sup.getAmountCents() === 'bigint' ? Number(sup.getAmountCents()) : sup.getAmountCents())}</p>
                        </button>

                        {#if selectedIndex === i}
                            <button type="button" class="plus-btn" onclick={() => {  }} aria-label="Add supplier">+</button>
                        {/if}
                    </li>
                {/each}
            {/if}
        </ul>
    </div>
</SectionContainer>

<style>
    .supplier-section {
        display: flex;
        flex-direction: column;
        height: 100%;
    }

    .supplier-pagination {
        display: flex;
        justify-content: center;
        align-items: center;
        gap: 12px;
        margin: 8px 0 12px;
    }

    .page-btn {
        background: #2673eb;
        color: white;
        border: none;
        width: 36px;
        height: 36px;
        border-radius: 50%;
        cursor: pointer;
        font-size: 1.2rem;
        line-height: 1;
        display: inline-flex;
        align-items: center;
        justify-content: center;
    }

    .page-btn:disabled {
        opacity: 0.5;
        cursor: not-allowed;
    }

    .page-indicator {
        min-width: 110px;
        text-align: center;
        font-weight: 600;
        color: #1f2937;
    }

    .chart-legend {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        margin: 0 0 8px auto;
        font-size: 0.8rem;
        font-weight: 600;
        color: #1f2937;
        margin-top: 8px;
    }

    .chart-legend-swatch {
        width: 14px;
        height: 14px;
        background: rgba(54, 162, 235, 0.6);
        border-radius: 2px;
        display: inline-block;
    }

    .chart-wrapper {
        width: 100%;
        height: 320px;
        margin-bottom: 8px;
        flex: 0 0 320px;
    }

    canvas {
        width: 100% !important;
        height: 100% !important;
    }

    .supplier-list {
        list-style: none;
        padding: 0;
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 12px;
        flex: 1 1 auto;
        overflow: auto;
        -webkit-overflow-scrolling: touch;
    }

    .supplier-list li {
        background: transparent;
        border-radius: 6px;
        padding: 0;
        position: relative;
    }

    .supplier-rect {
        display: block;
        width: 100%;
        text-align: left;
        background: #fff;
        border: 0;
        border-radius: 6px;
        padding: 12px;
        box-shadow: 0 1px 3px rgba(0,0,0,0.06);
        cursor: pointer;
    }

    .supplier-rect:focus,
    .page-btn:focus,
    .plus-btn:focus {
        outline: none;
        box-shadow: none;
    }

    .supplier-rect,
    .page-btn,
    .plus-btn {
        user-select: none;
        -webkit-user-select: none;
    }

    .amount {
        font-weight: 600;
        color: #333;
    }

    .supplier-list li.selected .supplier-rect {
        background: #0a3f87;
        color: #fff;
        box-shadow: 0 4px 12px rgba(8,63,135,0.12);
        transform: translateY(-2px);
    }

    .supplier-list li.selected .amount {
        color: #fff;
    }

    .supplier-list li:hover {
        transform: translateY(-1px);
    }

    .plus-btn {
        position: absolute;
        top: 8px;
        right: 8px;
        background: #2673eb;
        color: white;
        border: none;
        padding: 8px;
        border-radius: 6px;
        cursor: pointer;
        margin: 8px;
        font-weight: 700;
        box-shadow: 0 2px 6px rgba(0,0,0,0.12);
        z-index: 3;
        display: inline-flex;
        align-items: center;
        justify-content: center;
    }
</style>

