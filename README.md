# Análisis de Violencia de Género en Tunja, Colombia

## Introducción

Este proyecto analiza datos sobre la violencia de género en el municipio de Tunja, Colombia. El objetivo es comprender las características de los incidentes reportados, incluyendo tendencias temporales, demografía de víctimas y agresores, y factores contextuales. El proyecto utiliza un conjunto de datos de la Policía Nacional de Colombia, el cual es limpiado, cargado en una base de datos MySQL y explorado a través de una aplicación web sencilla.

## Conjunto de Datos

### Fuente
El conjunto de datos proviene de la plataforma "Datos Abiertos" del gobierno de Colombia y contiene información sobre la violencia de género reportada a la Policía Nacional en Tunja.

- **Enlace Directo:** [https://www.datos.gov.co/d/scei-6ce4](https://www.datos.gov.co/d/scei-6ce4)

### Descripción
El conjunto de datos incluye detalles granulares sobre cada incidente reportado, tales como:
- Fechas del reporte y del hecho
- Demografía de la víctima (edad, sexo, orientación sexual, estrato socioeconómico)
- Información del agresor (sexo, relación con la víctima)
- Detalles contextuales (ubicación, escenario, mecanismo de agresión)

### Calidad y Limpieza de Datos
El conjunto de datos inicial tenía varios problemas de calidad, incluyendo:
- Errores de ortografía y valores categóricos inconsistentes.
- Valores faltantes representados como la cadena de texto "nan".
- Formatos de fecha inconsistentes.

Se realizó un proceso de limpieza de datos para solucionar estos problemas, que incluyó:
- Estandarización de las entradas de texto.
- Consolidación de categorías similares.
- Manejo de los valores "nan" como verdaderos nulos.
- Eliminación de registros con fechas inconsistentes (p. ej., fecha de reporte anterior a la fecha del hecho).

Los datos limpios se almacenan en `cleaned_violence_data.csv`. El proceso de limpieza está documentado en el cuaderno `DatasetCM3010-Cleaning.ipynb`.

## Esquema de la Base de Datos

La base de datos está diseñada en 4ª Forma Normal (4NF) para garantizar la integridad de los datos y minimizar la redundancia. El esquema consiste en una tabla de hechos central, `Casos_Violencia`, y varias tablas de dimensiones para los datos categóricos.

### Diagrama E/R
Una representación visual del esquema de la base de datos se puede encontrar en los archivos `draw.io` del proyecto.

### Tablas
- **Tabla de Hechos:** `Casos_Violencia` (almacena los datos principales de los incidentes)
- **Tablas de Dimensiones:** `Barrios`, `Sexos`, `Seguridad_Social`, `Orientaciones_Sexuales`, `Identidades_Genero`, `Relaciones_Familiares`, `Relaciones_No_Familiares`, `Mecanismos_Agresion`, `Escenarios`, `Ambitos`

El esquema completo de la base de datos se puede encontrar en `create_schema.sql`.

## Instalación

1. **Clona el repositorio:**
   ```bash
   git clone <repository-url>
   cd <repository-directory>
   ```

2. **Configura la base de datos MySQL:**
   - Asegúrate de tener un servidor MySQL en funcionamiento.
   - Crea la base de datos y las tablas usando el script `create_schema.sql`:
     ```bash
     mysql -u <username> -p < create_schema.sql
     ```
   - Popula la base de datos usando el script `bulk_inserts.sql`. Puede que necesites ejecutar primero el script `create_bulk_inserts.py` para generar los archivos CSV necesarios.
     ```bash
     python create_bulk_inserts.py
     mysql -u <username> -p --local-infile=1 violencia_genero_db < bulk_inserts.sql
     ```

3. **Instala las dependencias de Python:**
   ```bash
   pip install -r requirements.txt
   ```

## Uso

Para ejecutar la aplicación web, ejecuta el siguiente comando:

```bash
python app.py
```

La aplicación estará disponible en `http://127.0.0.1:5000`. La aplicación web proporciona una interfaz de usuario para consultar la base de datos y explorar los datos.

## Consultas de Ejemplo

Aquí hay algunos ejemplos de consultas SQL utilizadas en la aplicación para analizar los datos:

### Distribución Anual de Incidentes
```sql
SELECT YEAR(Fecha_Hecho) as year, COUNT(*) as count
FROM Casos_Violencia
GROUP BY YEAR(Fecha_Hecho)
ORDER BY YEAR(Fecha_Hecho);
```

### Relaciones Más Comunes con el Agresor
```sql
SELECT r.Relacion, COUNT(*) as count
FROM Casos_Violencia cv
LEFT JOIN Relaciones_Familiares r ON cv.ID_Relacion_Familiar_Agresor = r.ID_Relacion_Familiar
GROUP BY r.Relacion
ORDER BY count DESC;
```

### Mayor Incidencia por Barrio
```sql
SELECT b.Nombre_Barrio, COUNT(*) as count
FROM Casos_Violencia cv
JOIN Barrios b ON cv.ID_Barrio_Victima = b.ID_Barrio
GROUP BY b.Nombre_Barrio
ORDER BY count DESC;
```
