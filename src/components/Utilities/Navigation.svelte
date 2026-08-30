<script lang="ts">
    import * as titles from "../../Constant/ComponentTitle";

    let { setView, selected }  = $props();
</script>

<div id="navBar">
    <button
        class="sectionTab"
        class:active={selected === titles.MARKET}
        on:click={() => setView(titles.MARKET)}>
        <h4>Industry trend</h4>
    </button>
    <button
        class="sectionTab"
        class:active={selected === titles.SUPPLIER}
        on:click={() => setView(titles.SUPPLIER)}>
        <h4>Explore Suppliers</h4>
    </button>
</div>

<style>
    #navBar {
        display: flex;
        gap: 8px;
        padding: 6px;
        background-color: #f3f6f9;
        border-bottom: 1px solid #cbd5e1;
        justify-content: center;
        align-items: center;
    }

    .sectionTab {
        background: transparent;
        border: none;
        padding: 10px 18px;
        border-radius: 4px;
        color: #0b3550;
        font-weight: 600;
        cursor: pointer;
        transition: background-color 150ms ease, color 150ms ease;
    }

    .sectionTab:hover {
        background-color: #e6eef6;
    }

    .sectionTab.active {
        background-color: #073763;
        color: #ffffff;
    }

    .sectionTab h4 {
        margin: 0;
        text-align: center;
        font-size: 0.95rem;
    }
</style>