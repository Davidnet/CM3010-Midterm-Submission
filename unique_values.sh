#!/bin/bash

file="Informaci_n_Violencia_de_g_nero_Municipio_de_Tunja__Boyac__20250624.csv"
# Set the unique threshold, 
UNIQUE_THRESHOLD=10

# Get the header and number of columns
header=$(head -n 1 "$file")
IFS=',' read -ra columns <<< "$header"
num_cols=${#columns[@]}


for i in $(seq 1 $num_cols); do
    col_name="${columns[$((i - 1))]}"
    
    # `cut -d',' -f${i}`: Extracts the column with index `i`.
    # `tail -n +2`: Skips the header row.
    # `sort | uniq`: Sorts the data and then removes duplicates.
    unique_values=$(cut -d',' -f${i} "$file" | tail -n +2 | sort | uniq)
    unique_count=$(echo "$unique_values" | wc -l)
    
    echo "- $col_name: $unique_count unique values"
    
    if [ "$unique_count" -lt "$UNIQUE_THRESHOLD" ]; then
        echo "$unique_values"
    fi
done

echo "--- Done ---"