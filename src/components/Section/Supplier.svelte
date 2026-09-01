<script lang="ts">
    import Chart from 'chart.js/auto';
    import { onMount, onDestroy, tick } from "svelte";
    import SectionContainer from "../Utilities/Section.svelte";
    import * as titles from "../../Constant/ComponentTitle";
    import { SupplierClient } from "../../Client/SupplierClient";
    import { SupplierDto } from "../../Dto/SupplierDto";

    const client: SupplierClient = SupplierClient.getInstance();
    const limit: number = 10; // TODO: load from config

    let nextSuppliers: SupplierDto[] = $state([]);
    let suppliers: SupplierDto[] = $state([]);
    let maxAmount: bigint = $state(100000000000); // 10 000 000 000

    let chartCanvas: HTMLCanvasElement | null = null;
    let chart: any = null;
    let selectedIndex: number | null = $state(null);
    
    onMount(() => {
        initSuppliers();
    });

    function getLastAmount(lastSup: SupplierDto | undefined): bigint
    {
        if (lastSup)
        {
            return lastSup.getAmountCents();
        }
        else
        {
            return maxAmount;
        }
    }

    function initSuppliers()
    {
        client.getSupplierMultiSelect(maxAmount, limit)
            .then(supps => {
                suppliers = supps;
                maxAmount = getLastAmount(supps.at(supps.length - 1));

                console.log("1", supps);
                
                client.getSupplierMultiSelect(maxAmount, limit)
                    .then(supps => {

                        console.log("2", supps);
                        nextSuppliers = supps;
                        maxAmount = getLastAmount(supps.at(supps.length - 1));
                        // initialize chart after we have the first page
                        createChart();
                        // select first supplier after DOM updates so the element exists
                        if (suppliers.length > 0) {
                            tick().then(() => selectIndex(0));
                        }
                    });
            });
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
        const backgroundColor = data.map((_, i) => (selectedIndex === i ? selectedColor : defaultColor));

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
                scales: {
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
        // update background colors to reflect selection
        const defaultColor = 'rgba(54, 162, 235, 0.6)';
        const selectedColor = 'rgba(8, 63, 135, 1)';
        chart.data.datasets[0].backgroundColor = chart.data.labels.map((_: any, i: number) => (selectedIndex === i ? selectedColor : defaultColor));
        chart.update();
    }

    function formatDollar(value: number | string | bigint) {
        const n = typeof value === 'bigint' ? Number(value) : Number(value || 0);
        const rounded = Math.round(n);
        // use locale formatting then replace commas with spaces
        return '$ ' + rounded.toLocaleString().replace(/,/g, ' ');
    }

    function selectIndex(idx: number) {
        selectedIndex = idx;
        // highlight list item and scroll to it
        const el = document.querySelector(`.supplier-list li[data-index="${idx}"]`) as HTMLElement | null;
        if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        updateChart();
    }

    function handleListClick(idx: number) {
        // toggle selection
        if (selectedIndex === idx) {
            selectedIndex = null;
        } else {
            selectIndex(idx);
        }
        updateChart();
    }
    function updateSuppliers()
    {
        client.getSupplierMultiSelect(maxAmount, limit)
            .then(supps => {
                // merge the previously loaded nextSuppliers into the main list
                suppliers = suppliers.concat(nextSuppliers);

                // shift: set nextSuppliers to the freshly fetched page
                nextSuppliers = supps;

                // update maxAmount based on the newly fetched nextSuppliers
                maxAmount = getLastAmount(supps.at(supps.length - 1));

                // clear any selection (indices may shift) and update chart to reflect new suppliers
                selectedIndex = null;
                updateChart();
            });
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
        <div class="supplier-header">
            <button class="next-btn" onclick={() => updateSuppliers()}>Next</button>
        </div>

        <div class="chart-wrapper">
            <canvas bind:this={chartCanvas}></canvas>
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
    .supplier-header {
        display: flex;
        justify-content: flex-end;
        margin-bottom: 8px;
    }

    .next-btn {
        background: #2673eb;
        color: white;
        border: none;
        padding: 8px;
        border-radius: 6px;
        cursor: pointer;
        margin: 8px;
    }

    .chart-wrapper {    
        width: 100%;
        height: 320px;
        margin-bottom: 16px;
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
        /* make list take remaining space and scroll internally */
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

    .supplier-rect:focus {
        outline: 3px solid rgba(38,115,235,0.2);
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

    /* new layout: keep header and chart fixed, list scrolls */
    .supplier-section {
        display: flex;
        flex-direction: column;
        height: 100%;
    }

    .supplier-header {
        flex: 0 0 auto;
    }

    .chart-wrapper {
        flex: 0 0 320px;
    }
</style>

