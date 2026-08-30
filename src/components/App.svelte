<script lang="ts">
    import Supplier from "./Section/Supplier.svelte";
    import * as titles from "../Constant/ComponentTitle";
    import Navigation from "./Utilities/Navigation.svelte";
    import Market from "./Section/Market.svelte";

    const views = {
        market: Market,
        supplier: Supplier
    };

    let selected: string = $state(titles.SUPPLIER);
    let View = $derived(views[selected] ?? Supplier);

    function setView(view: string): void {
        selected = view;
    }
</script>

<Navigation bind:selected={selected} bind:setView={setView}/>

<div id="sections">
    <svelte:component this={View} />
</div>

<style>
 #sections {
    background-color: bisque;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 98.75vw;
    height: 90vh;
 }
</style>