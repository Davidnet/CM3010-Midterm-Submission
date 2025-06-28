-- =================================================================
-- Database Creation Script for Gender-Based Violence Analysis
-- Target DBMS: MySQL 8.0
-- Schema: 4NF
-- =================================================================

-- Drop the database if it already exists to start with a clean slate
DROP DATABASE IF EXISTS `violencia_genero_db`;

-- Create the new database with appropriate character set and collation
CREATE DATABASE `violencia_genero_db`
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

-- Select the newly created database for use
USE `violencia_genero_db`;
SET NAMES 'utf8mb4';

-- =================================================================
-- 1. CREATION OF LOOKUP TABLES (DIMENSIONS)
-- =================================================================

-- Table for Barrios (Neighborhoods)
CREATE TABLE `Barrios` (
    `ID_Barrio` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `Nombre_Barrio` VARCHAR(255) NOT NULL,
    `Area_Residencia` VARCHAR(100) NOT NULL,
    PRIMARY KEY (`ID_Barrio`),
    UNIQUE KEY `uq_nombre_barrio` (`Nombre_Barrio`)
);

-- Table for Sexos (Sexes)
CREATE TABLE `Sexos` (
    `ID_Sexo` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `Sexo` VARCHAR(50) NOT NULL,
    PRIMARY KEY (`ID_Sexo`),
    UNIQUE KEY `uq_sexo` (`Sexo`)
);

-- Table for Seguridad_Social (Social Security Status)
CREATE TABLE `Seguridad_Social` (
    `ID_Seguridad_Social` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `Tipo` VARCHAR(100) NOT NULL,
    PRIMARY KEY (`ID_Seguridad_Social`),
    UNIQUE KEY `uq_tipo_seguridad_social` (`Tipo`)
);

-- Table for Orientaciones_Sexuales (Sexual Orientations)
CREATE TABLE `Orientaciones_Sexuales` (
    `ID_Orientacion_Sexual` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `Orientacion` VARCHAR(100) NOT NULL,
    PRIMARY KEY (`ID_Orientacion_Sexual`),
    UNIQUE KEY `uq_orientacion` (`Orientacion`)
);

-- Table for Identidades_Genero (Gender Identities)
CREATE TABLE `Identidades_Genero` (
    `ID_Identidad_Genero` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `Identidad` VARCHAR(100) NOT NULL,
    PRIMARY KEY (`ID_Identidad_Genero`),
    UNIQUE KEY `uq_identidad` (`Identidad`)
);

-- Table for Relaciones_Familiares (Familial Relationships)
CREATE TABLE `Relaciones_Familiares` (
    `ID_Relacion_Familiar` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `Relacion` VARCHAR(100) NOT NULL,
    PRIMARY KEY (`ID_Relacion_Familiar`),
    UNIQUE KEY `uq_relacion_familiar` (`Relacion`)
);

-- Table for Relaciones_No_Familiares (Non-Familial Relationships)
CREATE TABLE `Relaciones_No_Familiares` (
    `ID_Relacion_No_Familiar` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `Relacion` VARCHAR(100) NOT NULL,
    PRIMARY KEY (`ID_Relacion_No_Familiar`),
    UNIQUE KEY `uq_relacion_no_familiar` (`Relacion`)
);

-- Table for Mecanismos_Agresion (Mechanisms of Aggression)
CREATE TABLE `Mecanismos_Agresion` (
    `ID_Mecanismo_Agresion` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `Mecanismo` VARCHAR(255) NOT NULL,
    PRIMARY KEY (`ID_Mecanismo_Agresion`),
    UNIQUE KEY `uq_mecanismo` (`Mecanismo`)
);

-- Table for Escenarios (Scenarios/Locations)
CREATE TABLE `Escenarios` (
    `ID_Escenario` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `Escenario` VARCHAR(255) NOT NULL,
    PRIMARY KEY (`ID_Escenario`),
    UNIQUE KEY `uq_escenario` (`Escenario`)
);

-- Table for Ambitos (Spheres/Contexts)
CREATE TABLE `Ambitos` (
    `ID_Ambito` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `Ambito` VARCHAR(100) NOT NULL,
    PRIMARY KEY (`ID_Ambito`),
    UNIQUE KEY `uq_ambito` (`Ambito`)
);


-- =================================================================
-- 2. CREATION OF THE MAIN FACT TABLE
-- =================================================================

CREATE TABLE `Casos_Violencia` (
    `ID_Caso` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `Fecha_Hecho` DATETIME NOT NULL,
    `Fecha_Denuncia` DATETIME NOT NULL,
    `Edad_Victima` INT UNSIGNED,
    `Unidad_Medida_Edad_Victima` VARCHAR(20),
    `Estrato_Socioeconomico_Victima` INT,
    `Consumo_SPA_Victima` BOOLEAN,
    `Victima_Jefa_Hogar` BOOLEAN,
    `Antecedentes_Violencia` BOOLEAN,
    `Presencia_Alcohol_Otras_Sustancias` BOOLEAN,
    `Convive_Con_Agresor` BOOLEAN,
    
    -- Foreign Keys
    `ID_Sexo_Victima` INT UNSIGNED NOT NULL,
    `ID_Barrio_Victima` INT UNSIGNED NOT NULL,
    `ID_Seguridad_Social_Victima` INT UNSIGNED NOT NULL,
    `ID_Orientacion_Sexual_Victima` INT UNSIGNED NOT NULL,
    `ID_Identidad_Genero_Victima` INT UNSIGNED NOT NULL,
    `ID_Sexo_Agresor` INT UNSIGNED NOT NULL,
    `ID_Relacion_Familiar_Agresor` INT UNSIGNED NOT NULL,
    `ID_Relacion_No_Familiar_Agresor` INT UNSIGNED NOT NULL,
    `ID_Mecanismo_Agresion` INT UNSIGNED NOT NULL,
    `ID_Escenario_Hecho` INT UNSIGNED NOT NULL,
    `ID_Ambito_Hecho` INT UNSIGNED NOT NULL,

    PRIMARY KEY (`ID_Caso`),

    -- Foreign Key Constraints
    CONSTRAINT `fk_caso_sexo_victima` FOREIGN KEY (`ID_Sexo_Victima`) REFERENCES `Sexos`(`ID_Sexo`) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_caso_barrio_victima` FOREIGN KEY (`ID_Barrio_Victima`) REFERENCES `Barrios`(`ID_Barrio`) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_caso_seguridad_social_victima` FOREIGN KEY (`ID_Seguridad_Social_Victima`) REFERENCES `Seguridad_Social`(`ID_Seguridad_Social`) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_caso_orientacion_sexual_victima` FOREIGN KEY (`ID_Orientacion_Sexual_Victima`) REFERENCES `Orientaciones_Sexuales`(`ID_Orientacion_Sexual`) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_caso_identidad_genero_victima` FOREIGN KEY (`ID_Identidad_Genero_Victima`) REFERENCES `Identidades_Genero`(`ID_Identidad_Genero`) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_caso_sexo_agresor` FOREIGN KEY (`ID_Sexo_Agresor`) REFERENCES `Sexos`(`ID_Sexo`) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_caso_relacion_familiar_agresor` FOREIGN KEY (`ID_Relacion_Familiar_Agresor`) REFERENCES `Relaciones_Familiares`(`ID_Relacion_Familiar`) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_caso_relacion_no_familiar_agresor` FOREIGN KEY (`ID_Relacion_No_Familiar_Agresor`) REFERENCES `Relaciones_No_Familiares`(`ID_Relacion_No_Familiar`) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_caso_mecanismo_agresion` FOREIGN KEY (`ID_Mecanismo_Agresion`) REFERENCES `Mecanismos_Agresion`(`ID_Mecanismo_Agresion`) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_caso_escenario_hecho` FOREIGN KEY (`ID_Escenario_Hecho`) REFERENCES `Escenarios`(`ID_Escenario`) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_caso_ambito_hecho` FOREIGN KEY (`ID_Ambito_Hecho`) REFERENCES `Ambitos`(`ID_Ambito`) ON DELETE RESTRICT ON UPDATE CASCADE
);
