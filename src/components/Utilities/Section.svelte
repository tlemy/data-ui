<script lang="ts">
    let { children, title } = $props();
</script>

<div id={title} class="section">
    {@render children?.()}
</div>

<style>
    .section {
        border: 1px solid red;
        width: 90rem;
        height: 100%;
    }
</style>