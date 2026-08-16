#!/bin/bash
sed -i 's/if (isAdminRoute && (authLoading || instLoading)) {/if (instLoading || (isAdminRoute && authLoading)) {/' src/App.tsx
