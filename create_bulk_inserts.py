# /// script
# dependencies = [
#   "pandas",
# ]
# ///
# Author: David
# usage uv run -s create_bulk_inserts.py

import os

import pandas as pd


def create_lookup_table(
    df, column_name, table_name, id_col_name, val_col_name, output_dir
):
    """
    Creates a CSV for a lookup table from a DataFrame column.

    Args:
        df (pd.DataFrame): The main DataFrame.
        column_name (str): The name of the column to extract unique values from.
        table_name (str): The name of the lookup table (and the output CSV file).
        id_col_name (str): The name for the ID column in the lookup table.
        val_col_name (str): The name for the value column in the lookup table.
        output_dir (str): The directory to save the CSV file in.

    Returns:
        pd.DataFrame: The created lookup table as a DataFrame.
    """
    unique_values = df[column_name].dropna().unique()
    lookup_df = pd.DataFrame({val_col_name: unique_values})
    lookup_df.insert(0, id_col_name, range(1, len(lookup_df) + 1))

    # Create a mapping for the foreign key replacement later
    mapping = lookup_df.set_index(val_col_name)[id_col_name].to_dict()

    # Save the lookup table to a CSV file
    file_path = os.path.join(output_dir, f"{table_name}.csv")
    lookup_df.to_csv(file_path, index=False)
    print(f"Successfully created {file_path}")

    return mapping


def main(input_csv_path="cleaned_violence_data.csv", output_dir="database_tables"):
    """
    Main function to read the cleaned data and generate CSVs for each SQL table.
    """

    if not os.path.exists(output_dir):
        os.makedirs(output_dir)
        print(f"Created directory: {output_dir}")

    try:
        df = pd.read_csv(input_csv_path)
        # Convert date columns to datetime objects to ensure proper formatting
        df["FECHA_ DEL_ HECHO"] = pd.to_datetime(df["FECHA_ DEL_ HECHO"])
        df["FECHA_ DE_ LA_ DENUNCIA"] = pd.to_datetime(df["FECHA_ DE_ LA_ DENUNCIA"])
    except FileNotFoundError as e:
        print(
            f"Error: The file '{input_csv_path}' was not found. Please make sure it's in the same directory as the script."
        )
        raise e

    casos_violencia_df = df.copy()

    # Barrios
    barrios_df = (
        df[["BARRIO_ DE_ LA_ VICTIMA", "AREA_ DE_ RESIDENCIA_ DE_ LA_ VICTIMA"]]
        .drop_duplicates()
        .reset_index(drop=True)
    )
    barrios_df.columns = ["Nombre_Barrio", "Area_Residencia"]
    barrios_df.insert(0, "ID_Barrio", range(1, len(barrios_df) + 1))
    barrios_map = barrios_df.set_index("Nombre_Barrio")["ID_Barrio"].to_dict()
    barrios_path = os.path.join(output_dir, "Barrios.csv")
    barrios_df.to_csv(barrios_path, index=False)
    print(f"Successfully created {barrios_path}")

    # Sexos (combine from victim and aggressor to have a single source of truth)
    sexos_victima = df["SEXO_ DE_ LA_ VICTIMA"].unique()
    sexos_agresor = df["SEXO_ DEL_ AGRESOR"].unique()
    all_sexos = pd.Series(list(set(sexos_victima) | set(sexos_agresor)))
    sexos_df = pd.DataFrame({"Sexo": all_sexos.dropna()})
    sexos_df.insert(0, "ID_Sexo", range(1, len(sexos_df) + 1))
    sexos_map = sexos_df.set_index("Sexo")["ID_Sexo"].to_dict()
    sexos_path = os.path.join(output_dir, "Sexos.csv")
    sexos_df.to_csv(sexos_path, index=False)
    print(f"Successfully created {sexos_path}")

    seguridad_social_map = create_lookup_table(
        df,
        "SEGURIDAD_ SOCIAL_ DE_ LA_ VICTIMA",
        "Seguridad_Social",
        "ID_Seguridad_Social",
        "Tipo",
        output_dir,
    )
    orientaciones_sexuales_map = create_lookup_table(
        df,
        "ORIENTACION_ SEXUAL_ DE _LA_ VICTIMA",
        "Orientaciones_Sexuales",
        "ID_Orientacion_Sexual",
        "Orientacion",
        output_dir,
    )
    identidades_genero_map = create_lookup_table(
        df,
        "IDENTIDAD_ DE_ GENERO_ DE_ LA_ VICTIMA",
        "Identidades_Genero",
        "ID_Identidad_Genero",
        "Identidad",
        output_dir,
    )
    relaciones_familiares_map = create_lookup_table(
        df,
        "RELACION_ CON_ LA_ VICTIMA",
        "Relaciones_Familiares",
        "ID_Relacion_Familiar",
        "Relacion",
        output_dir,
    )
    relaciones_no_familiares_map = create_lookup_table(
        df,
        "RELACION_ NO_ FAMILIAR",
        "Relaciones_No_Familiares",
        "ID_Relacion_No_Familiar",
        "Relacion",
        output_dir,
    )
    mecanismos_agresion_map = create_lookup_table(
        df,
        "MECANISMO_ UTILIZADO_ PARA_ LA_ AGRESION",
        "Mecanismos_Agresion",
        "ID_Mecanismo_Agresion",
        "Mecanismo",
        output_dir,
    )
    escenarios_map = create_lookup_table(
        df, "ESCENARIO", "Escenarios", "ID_Escenario", "Escenario", output_dir
    )
    ambitos_map = create_lookup_table(
        df, "AMBITO_ O_ LUGAR", "Ambitos", "ID_Ambito", "Ambito", output_dir
    )

    casos_violencia_df["ID_Sexo_Victima"] = df["SEXO_ DE_ LA_ VICTIMA"].map(sexos_map)
    casos_violencia_df["ID_Barrio_Victima"] = df["BARRIO_ DE_ LA_ VICTIMA"].map(
        barrios_map
    )
    casos_violencia_df["ID_Seguridad_Social_Victima"] = df[
        "SEGURIDAD_ SOCIAL_ DE_ LA_ VICTIMA"
    ].map(seguridad_social_map)
    casos_violencia_df["ID_Orientacion_Sexual_Victima"] = df[
        "ORIENTACION_ SEXUAL_ DE _LA_ VICTIMA"
    ].map(orientaciones_sexuales_map)
    casos_violencia_df["ID_Identidad_Genero_Victima"] = df[
        "IDENTIDAD_ DE_ GENERO_ DE_ LA_ VICTIMA"
    ].map(identidades_genero_map)
    casos_violencia_df["ID_Sexo_Agresor"] = df["SEXO_ DEL_ AGRESOR"].map(sexos_map)
    casos_violencia_df["ID_Relacion_Familiar_Agresor"] = df[
        "RELACION_ CON_ LA_ VICTIMA"
    ].map(relaciones_familiares_map)
    casos_violencia_df["ID_Relacion_No_Familiar_Agresor"] = df[
        "RELACION_ NO_ FAMILIAR"
    ].map(relaciones_no_familiares_map)
    casos_violencia_df["ID_Mecanismo_Agresion"] = df[
        "MECANISMO_ UTILIZADO_ PARA_ LA_ AGRESION"
    ].map(mecanismos_agresion_map)
    casos_violencia_df["ID_Escenario_Hecho"] = df["ESCENARIO"].map(escenarios_map)
    casos_violencia_df["ID_Ambito_Hecho"] = df["AMBITO_ O_ LUGAR"].map(ambitos_map)

    # Convert 'SI'/'NO' columns to boolean (1/0)
    bool_cols = [
        "CONSUMO_ DE_ SPA_ DE_ LA_ VICTIMA",
        "VICTIMA_ CON_ JEFATURA_ DE_ HOGAR",
        "ANTECEDENTES_ DE_ VIOLENCIA",
        "PRESENCIA _DE_ ALCOHOL_ U_ OTRAS_ SUSTANCIAS",
        "CONVIVE_ CON_ EL_ AGRESOR",
    ]
    for col in bool_cols:
        casos_violencia_df[col] = casos_violencia_df[col].apply(
            lambda x: 1 if x == "SI" else 0
        )

    # Rename columns to match the SQL schema
    casos_violencia_df = casos_violencia_df.rename(
        columns={
            "FECHA_ DEL_ HECHO": "Fecha_Hecho",
            "FECHA_ DE_ LA_ DENUNCIA": "Fecha_Denuncia",
            "EDAD_ DE_ LA_ VICTIMA": "Edad_Victima",
            "UNIDAD_DE_MEDIDA_DE_LA_EDAD_DE_LA_VICTIMA": "Unidad_Medida_Edad_Victima",
            "ESTRATO_SOCIECONOMICO_ DE_ LA_ VICTIMA": "Estrato_Socioeconomico_Victima",
            "CONSUMO_ DE_ SPA_ DE_ LA_ VICTIMA": "Consumo_SPA_Victima",
            "VICTIMA_ CON_ JEFATURA_ DE_ HOGAR": "Victima_Jefa_Hogar",
            "ANTECEDENTES_ DE_ VIOLENCIA": "Antecedentes_Violencia",
            "PRESENCIA _DE_ ALCOHOL_ U_ OTRAS_ SUSTANCIAS": "Presencia_Alcohol_Otras_Sustancias",
            "CONVIVE_ CON_ EL_ AGRESOR": "Convive_Con_Agresor",
        }
    )

    # Select and order columns for the final Casos_Violencia table
    final_columns = [
        "Fecha_Hecho",
        "Fecha_Denuncia",
        "Edad_Victima",
        "Unidad_Medida_Edad_Victima",
        "Estrato_Socioeconomico_Victima",
        "Consumo_SPA_Victima",
        "Victima_Jefa_Hogar",
        "Antecedentes_Violencia",
        "Presencia_Alcohol_Otras_Sustancias",
        "Convive_Con_Agresor",
        "ID_Sexo_Victima",
        "ID_Barrio_Victima",
        "ID_Seguridad_Social_Victima",
        "ID_Orientacion_Sexual_Victima",
        "ID_Identidad_Genero_Victima",
        "ID_Sexo_Agresor",
        "ID_Relacion_Familiar_Agresor",
        "ID_Relacion_No_Familiar_Agresor",
        "ID_Mecanismo_Agresion",
        "ID_Escenario_Hecho",
        "ID_Ambito_Hecho",
    ]
    casos_violencia_final_df = casos_violencia_df[final_columns]
    casos_violencia_final_df.insert(
        0, "ID_Caso", range(1, len(casos_violencia_final_df) + 1)
    )

    casos_violencia_path = os.path.join(output_dir, "Casos_Violencia.csv")
    casos_violencia_final_df.to_csv(
        casos_violencia_path,
        index=False,
        date_format="%Y-%m-%d %H:%M:%S",
        encoding="utf-8",
    )
    print(f"Successfully created {casos_violencia_path}")
    print("\nAll CSV files have been generated in the 'database_tables' folder.")


if __name__ == "__main__":
    main()
