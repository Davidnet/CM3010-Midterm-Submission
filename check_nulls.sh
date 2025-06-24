#!/bin/bash
file="Informaci_n_Violencia_de_g_nero_Municipio_de_Tunja__Boyac__20250624.csv"

echo "--- Missing values per column for '$file' ---"

# Read the header and get column names
header=$(head -n 1 "$file")
IFS=',' read -ra columns <<< "$header"
num_cols=${#columns[@]}

# Iterate over each column by its index
for i in $(seq 1 $num_cols); do
    col_name="${columns[$((i - 1))]}"

    # Use awk to count empty fields, skipping the header (NR>1)
    missing_count=$(awk -F',' -v col_idx="$i" 'NR>1 { if ($col_idx == "" || $col_idx ~ /^[[:space:]]*$/) count++ } END { print count }' "$file")

    # Check if missing_count is an integer and is greater than 0.
    if (( missing_count > 0 )); then
        echo "- $col_name: $missing_count missing values"
    fi
done

echo "--- Done ---"