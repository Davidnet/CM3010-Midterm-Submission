# Gender-Based Violence Analysis in Tunja, Colombia

## Introduction

This project analyzes data on gender-based violence in the municipality of Tunja, Colombia. The goal is to understand the characteristics of reported incidents, including temporal trends, victim and aggressor demographics, and contextual factors. The project uses a dataset from the Colombian National Police, which is cleaned, loaded into a MySQL database, and explored through a simple web application.

## Dataset

### Source
The dataset is sourced from the "Datos Abiertos" platform of the Colombian government and contains information on gender-based violence reported to the National Police in Tunja.

- **Direct Link:** [https://www.datos.gov.co/d/scei-6ce4](https://www.datos.gov.co/d/scei-6ce4)

### Description
The dataset includes granular details about each reported incident, such as:
- Dates of the report and the incident
- Victim demographics (age, sex, sexual orientation, socioeconomic stratum)
- Aggressor information (sex, relationship to the victim)
- Contextual details (location, scenario, mechanism of aggression)

### Data Quality and Cleaning
The initial dataset had several quality issues, including:
- Misspellings and inconsistent categorical values.
- Missing values represented as the string "nan".
- Inconsistent date formats.

A data cleaning process was performed to address these issues, which included:
- Standardizing textual entries.
- Consolidating similar categories.
- Handling "nan" values as true nulls.
- Dropping records with inconsistent dates (e.g., report date before the incident date).

The cleaned data is stored in `cleaned_violence_data.csv`. The cleaning process is documented in the `DatasetCM3010-Cleaning.ipynb` notebook.

## Database Schema

The database is designed in 4th Normal Form (4NF) to ensure data integrity and minimize redundancy. The schema consists of a central fact table, `Casos_Violencia`, and several dimension tables for categorical data.

### E/R Diagram
A visual representation of the database schema can be found in the project's `draw.io` files.

### Tables
- **Fact Table:** `Casos_Violencia` (stores the main incident data)
- **Dimension Tables:** `Barrios`, `Sexos`, `Seguridad_Social`, `Orientaciones_Sexuales`, `Identidades_Genero`, `Relaciones_Familiares`, `Relaciones_No_Familiares`, `Mecanismos_Agresion`, `Escenarios`, `Ambitos`

The complete database schema can be found in `create_schema.sql`.

## Installation

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd <repository-directory>
   ```

2. **Set up the MySQL database:**
   - Ensure you have a MySQL server running.
   - Create the database and tables using the `create_schema.sql` script:
     ```bash
     mysql -u <username> -p < create_schema.sql
     ```
   - Populate the database using the `bulk_inserts.sql` script. You may need to run the `create_bulk_inserts.py` script first to generate the necessary CSV files.
     ```bash
     python create_bulk_inserts.py
     mysql -u <username> -p --local-infile=1 violencia_genero_db < bulk_inserts.sql
     ```

3. **Install Python dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

## Usage

To run the web application, execute the following command:

```bash
python app.py
```

The application will be available at `http://127.0.0.1:5000`. The web application provides a user interface to query the database and explore the data.

## Sample Queries

Here are some examples of SQL queries used in the application to analyze the data:

### Annual Distribution of Incidents
```sql
SELECT YEAR(Fecha_Hecho) as year, COUNT(*) as count
FROM Casos_Violencia
GROUP BY YEAR(Fecha_Hecho)
ORDER BY YEAR(Fecha_Hecho);
```

### Most Common Aggressor Relationships
```sql
SELECT r.Relacion, COUNT(*) as count
FROM Casos_Violencia cv
LEFT JOIN Relaciones_Familiares r ON cv.ID_Relacion_Familiar_Agresor = r.ID_Relacion_Familiar
GROUP BY r.Relacion
ORDER BY count DESC;
```

### Highest Incidence by Neighborhood
```sql
SELECT b.Nombre_Barrio, COUNT(*) as count
FROM Casos_Violencia cv
JOIN Barrios b ON cv.ID_Barrio_Victima = b.ID_Barrio
GROUP BY b.Nombre_Barrio
ORDER BY count DESC;
```
