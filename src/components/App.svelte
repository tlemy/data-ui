<script lang="ts">
    import Supplier from "./Section/Supplier.svelte";
    import * as titles from "../Constant/ComponentTitle";
    import Navigation from "./Utilities/Navigation.svelte";
    import Market from "./Section/Market.svelte";
    import type { Component } from "svelte";

    let views: Record<string, Component>= {};
    views[titles.MARKET] = Market;
    views[titles.SUPPLIER] = Supplier;

    let selected: string = $state(titles.SUPPLIER);
    let View = $derived(views[selected] ?? Supplier);
</script>

<Navigation bind:view={selected}/>

<div id="sections">
    <View/>
</div>

<style>
 #sections {
    background-color: bisque;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 93vh;
 }
</style>