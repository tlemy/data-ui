<script lang="ts">
    let { children, title } = $props();
</script>

<div id={title} class="section">
    {@render children?.()}
</div>

<style>
    .section {
        width: 90rem;
        height: 100%;
    }
</style>