<script lang="ts">
    import { onMount } from "svelte";
    import SectionContainer from "../Utilities/Section.svelte";
    import * as titles from "../../Constant/ComponentTitle";
    import { SupplierClient } from "../../Client/SupplierClient";
    import { SupplierDto } from "../../Dto/SupplierDto";

    const client: SupplierClient = SupplierClient.getInstance();
    const limit: number = 2; // TODO: load from config

    let nextSuppliers: SupplierDto[] = $state([]);
    let suppliers: SupplierDto[] = $state([]);
    let maxAmount: bigint = $state(BigInt(0));
    
    onMount(() => {
        // initSuppliers();
    });

    function getLastAmount(lastSup: SupplierDto | undefined): bigint
    {
        if (lastSup)
        {
            return lastSup.getAmountCents();
        }
        else
        {
            throw new Error("Previous supplier undefined");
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
                    });
            });
    }

    function updateSuppliers(amount: bigint)
    {
        client.getSupplierMultiSelect(amount, limit)
            .then(supps => {
                nextSuppliers = supps;
                maxAmount = getLastAmount(supps.at(supps.length - 1));
            });
    }
</script>

<SectionContainer title={titles.SUPPLIER}>
    Supplier
    <ul>
        {#if suppliers.length > 0}
            {#each suppliers as sup}
                <li>
                    <h6>{sup.getSeaoName()}</h6>
                    <p>{sup.getAmountCents()}</p>
                </li>
            {/each}
        {/if}
        
    </ul>
    <ul>
        {#if nextSuppliers.length > 0}
            {#each nextSuppliers as sup}
                <li>
                    <h6>{sup.getSeaoName()}</h6>
                    <p>{sup.getAmountCents()}</p>
                </li>
            {/each}
        {/if}
    </ul>
</SectionContainer>