<script lang="ts">
    import Chart from 'chart.js/auto';
    import { onDestroy, onMount } from "svelte";
    import Section from "../Utilities/Section.svelte";
    import * as titles from "../../Constant/ComponentTitle";
    import { TenderClient } from "../../Client/TenderClient";
    import { TendersPerMonthDto } from "../../Dto/TendersPerMonthDto";

    const client: TenderClient = TenderClient.getInstance();

    let industry: number = $state(0);
    let chartCanvas: HTMLCanvasElement | null = null;
    let chart: any = null;

    onMount(() => {
        createGraph();
    });

    function formatYearMonth(value: Date | string | null | undefined): string {
        if (!value) {
            return "";
        }

        const date = value instanceof Date ? value : new Date(value);

        if (Number.isNaN(date.getTime())) {
            return String(value);
        }

        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        return `${year}-${month}`;
    }

    async function createGraph()
    {
        try {
            const data: TendersPerMonthDto[] = await client.getTendersPerMonth(industry);
            const labels = data.map(d => formatYearMonth(d.getYearMonth()));
            const values = data.map(d => d.getNum());

            if (chart) {
                chart.destroy();
            }

            if (!chartCanvas) {
                return;
            }

            chart = new Chart(chartCanvas, {
                type: 'line',
                data: {
                    labels,
                    datasets: [
                        {
                            label: 'Number of tenders',
                            data: values,
                            borderColor: 'rgba(54, 162, 235, 1)',
                            backgroundColor: 'rgba(54, 162, 235, 0.2)',
                            borderWidth: 2,
                            fill: false,
                            tension: 0.2,
                            pointRadius: 3,
                            pointHoverRadius: 5
                        }
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    animation: false,
                    interaction: {
                        mode: 'nearest',
                        intersect: false
                    },
                    plugins: {
                        legend: {
                            display: true
                        }
                    },
                    scales: {
                        x: {
                            title: {
                                display: true,
                                text: 'Year-Month'
                            }
                        },
                        y: {
                            title: {
                                display: true,
                                text: 'Num'
                            },
                            beginAtZero: false
                        }
                    }
                }
            });
        } catch (error) {
            console.error('Failed to load market chart data', error);
        }
    }

    onDestroy(() => {
        if (chart) {
            chart.destroy();
            chart = null;
        }
    });
</script>

<Section title={titles.MARKET}>
   <div class="chart-wrapper">
      <canvas bind:this={chartCanvas}></canvas>
   </div>
</Section>

<style>
    .chart-wrapper {
        position: relative;
        height: 320px;
        width: 100%;
    }

    canvas {
        width: 100% !important;
        height: 100% !important;
    }
</style>